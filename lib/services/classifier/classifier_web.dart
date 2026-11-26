import 'package:flutter/foundation.dart';
import 'classifier_base.dart';

ClassifierServiceBase getClassifierService() => ClassifierWebImpl();

class ClassifierWebImpl implements ClassifierServiceBase {
  @override
  bool get isReady => true;

  @override
  Future<void> initialize() async {
    debugPrint("Web platform: on-device TFLite bypassed in favor of Gemini cloud AI.");
  }

  @override
  Future<ClassificationResult?> classifyImage(Uint8List imageBytes) async {
    return null;
  }

  @override
  void close() {}
}
