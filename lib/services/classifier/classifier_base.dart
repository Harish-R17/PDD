import 'dart:typed_data';

class ClassificationResult {
  final String label;
  final double cancerProbability;
  final double nonCancerProbability;
  final double confidence;

  ClassificationResult({
    required this.label,
    required this.cancerProbability,
    required this.nonCancerProbability,
    required this.confidence,
  });

  bool get isCancer => label == "CANCER";
}

abstract class ClassifierServiceBase {
  bool get isReady;
  Future<void> initialize();
  Future<ClassificationResult?> classifyImage(Uint8List imageBytes);
  void close();
}
