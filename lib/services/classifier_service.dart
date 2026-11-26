import 'dart:typed_data';
import 'classifier/classifier_base.dart';
import 'classifier/classifier_stub.dart'
    if (dart.library.io) 'classifier/classifier_io.dart'
    if (dart.library.js_interop) 'classifier/classifier_web.dart'
    if (dart.library.html) 'classifier/classifier_web.dart';

export 'classifier/classifier_base.dart';

class ClassifierService {
  late final ClassifierServiceBase _delegate;

  ClassifierService() {
    _delegate = getClassifierService();
  }

  bool get isReady => _delegate.isReady;
  Future<void> initialize() => _delegate.initialize();
  Future<ClassificationResult?> classifyImage(Uint8List imageBytes) => _delegate.classifyImage(imageBytes);
  void close() => _delegate.close();
}
