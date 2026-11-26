import 'package:flutter_test/flutter_test.dart';
import 'package:oral_cancer_screening/models/user_model.dart';
import 'package:oral_cancer_screening/models/screening_model.dart';

void main() {
  group('UserModel Tests', () {
    test('UserModel converts to and from JSON correctly', () {
      final user = UserModel(
        id: 'user_123',
        email: 'test@example.com',
        name: 'Dr. John Doe',
        phone: '+919876543210',
        profileImage: 'base64_sample_image',
      );

      final json = user.toJson();
      expect(json['id'], 'user_123');
      expect(json['email'], 'test@example.com');
      expect(json['name'], 'Dr. John Doe');
      expect(json['phone'], '+919876543210');
      expect(json['profileImage'], 'base64_sample_image');

      final fromJsonUser = UserModel.fromJson(json);
      expect(fromJsonUser.id, 'user_123');
      expect(fromJsonUser.email, 'test@example.com');
      expect(fromJsonUser.name, 'Dr. John Doe');
      expect(fromJsonUser.phone, '+919876543210');
      expect(fromJsonUser.profileImage, 'base64_sample_image');
    });
  });

  group('ScreeningModel Tests', () {
    test('ScreeningModel converts to and from JSON correctly', () {
      final patient = PatientDetails(
        name: 'Alice Smith',
        age: 34,
        gender: 'Female',
        smokingHabit: 'Never',
        drinkingHabit: 'Social',
        symptoms: 'Mild irritation on cheek',
      );

      final screening = ScreeningModel(
        id: 'screen_001',
        imagePath: 'data:image/jpeg;base64,...',
        riskLevel: 'Low',
        confidence: 96.5,
        conditionDetails: 'Benign tissue appearance.',
        aiRecommendations: ['Routine 6-month checkup', 'Maintain good oral hygiene'],
        date: DateTime(2026, 11, 17, 10, 30),
        patientDetails: patient,
      );

      final json = screening.toJson();
      expect(json['id'], 'screen_001');
      expect(json['riskLevel'], 'Low');
      expect(json['confidence'], 96.5);
      expect(json['patientDetails']['name'], 'Alice Smith');
      expect(json['aiRecommendations'].length, 2);

      final fromJson = ScreeningModel.fromJson(json);
      expect(fromJson.id, 'screen_001');
      expect(fromJson.riskLevel, 'Low');
      expect(fromJson.confidence, 96.5);
      expect(fromJson.patientDetails.name, 'Alice Smith');
      expect(fromJson.patientDetails.age, 34);
      expect(fromJson.aiRecommendations.first, 'Routine 6-month checkup');
    });

    test('PatientDetails converts to and from JSON correctly', () {
      final patient = PatientDetails(
        name: 'Bob Johnson',
        age: 52,
        gender: 'Male',
        smokingHabit: 'Current',
        drinkingHabit: 'Heavy',
        symptoms: 'Non-healing ulcer on tongue',
      );

      final json = patient.toJson();
      expect(json['name'], 'Bob Johnson');
      expect(json['age'], 52);
      expect(json['gender'], 'Male');
      expect(json['smokingHabit'], 'Current');
      expect(json['drinkingHabit'], 'Heavy');
      expect(json['symptoms'], 'Non-healing ulcer on tongue');

      final fromJson = PatientDetails.fromJson(json);
      expect(fromJson.name, 'Bob Johnson');
      expect(fromJson.age, 52);
      expect(fromJson.smokingHabit, 'Current');
      expect(fromJson.drinkingHabit, 'Heavy');
    });
  });
}
