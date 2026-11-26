import 'package:flutter/services.dart';
import 'package:image/image.dart' as img;
import 'package:tflite_flutter/tflite_flutter.dart';
import 'package:flutter/foundation.dart';
import 'classifier_base.dart';

ClassifierServiceBase getClassifierService() => ClassifierServiceImpl();

class ClassifierServiceImpl implements ClassifierServiceBase {
  Interpreter? _interpreter;
  List<String> _labels = ['CANCER', 'NON CANCER'];
  bool _isInitialized = false;

  @override
  bool get isReady => _isInitialized && _interpreter != null;

  @override
  Future<void> initialize() async {
    if (_isInitialized) return;
    try {
      try {
        final labelsData = await rootBundle.loadString('assets/labels.txt');
        _labels = labelsData
            .split('\n')
            .map((s) => s.trim())
            .where((s) => s.isNotEmpty)
            .toList();
      } catch (e) {
        debugPrint("Using default labels: $e");
      }

      _interpreter = await Interpreter.fromAsset('assets/model.tflite');
      _isInitialized = true;
      debugPrint("✅ TFLite Interpreter initialized successfully with labels: $_labels");
    } catch (e) {
      debugPrint("Error initializing TFLite Interpreter: $e");
    }
  }

  @override
  Future<ClassificationResult?> classifyImage(Uint8List imageBytes) async {
    if (!_isInitialized || _interpreter == null) {
      await initialize();
    }

    if (_interpreter == null) {
      debugPrint("TFLite interpreter not available.");
      return null;
    }

    try {
      final decodedImage = img.decodeImage(imageBytes);
      if (decodedImage == null) return null;

      final resizedImage = img.copyResize(decodedImage, width: 224, height: 224);

      var input = List.generate(
        1,
        (i) => List.generate(
          224,
          (y) => List.generate(
            224,
            (x) {
              final pixel = resizedImage.getPixel(x, y);
              return [
                (pixel.r / 127.5) - 1.0,
                (pixel.g / 127.5) - 1.0,
                (pixel.b / 127.5) - 1.0,
              ];
            },
          ),
        ),
      );

      var output = List.generate(1, (_) => List.filled(_labels.length, 0.0));

      _interpreter!.run(input, output);

      final probabilities = output[0];
      int cancerIdx = _labels.indexOf('CANCER');
      if (cancerIdx == -1) cancerIdx = 0;
      int nonCancerIdx = _labels.indexOf('NON CANCER');
      if (nonCancerIdx == -1) nonCancerIdx = 1;

      final cancerProb = probabilities[cancerIdx];
      final nonCancerProb = probabilities[nonCancerIdx];

      int maxIdx = 0;
      double maxProb = probabilities[0];
      for (int i = 1; i < probabilities.length; i++) {
        if (probabilities[i] > maxProb) {
          maxProb = probabilities[i];
          maxIdx = i;
        }
      }

      return ClassificationResult(
        label: _labels[maxIdx],
        cancerProbability: cancerProb,
        nonCancerProbability: nonCancerProb,
        confidence: (maxProb * 100).clamp(0.0, 100.0),
      );
    } catch (e) {
      debugPrint("Error running TFLite classification: $e");
      return null;
    }
  }

  @override
  void close() {
    _interpreter?.close();
    _interpreter = null;
    _isInitialized = false;
  }
}
