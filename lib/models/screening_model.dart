class ScreeningModel {
  final String id;
  final DateTime date;
  final String imagePath;
  final String riskLevel; // Low, Medium, High
  final String conditionDetails;
  final double confidence;
  final List<String> aiRecommendations;
  final PatientDetails patientDetails;

  ScreeningModel({
    required this.id,
    required this.date,
    required this.imagePath,
    required this.riskLevel,
    required this.conditionDetails,
    required this.confidence,
    required this.aiRecommendations,
    required this.patientDetails,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'date': date.toIso8601String(),
        'imagePath': imagePath,
        'riskLevel': riskLevel,
        'conditionDetails': conditionDetails,
        'confidence': confidence,
        'aiRecommendations': aiRecommendations,
        'patientDetails': patientDetails.toJson(),
      };

  factory ScreeningModel.fromJson(Map<String, dynamic> json) {
    DateTime parsedDate;
    if (json['date'] != null) {
      if (json['date'] is String) {
        parsedDate = DateTime.tryParse(json['date']) ?? DateTime.now();
      } else {
        try {
          parsedDate = (json['date'] as dynamic).toDate();
        } catch (_) {
          parsedDate = DateTime.now();
        }
      }
    } else {
      parsedDate = DateTime.now();
    }

    return ScreeningModel(
      id: json['id']?.toString() ?? DateTime.now().millisecondsSinceEpoch.toString(),
      date: parsedDate,
      imagePath: json['imagePath']?.toString() ?? '',
      riskLevel: json['riskLevel']?.toString() ?? 'Low',
      conditionDetails: json['conditionDetails']?.toString() ?? 'No details available.',
      confidence: (json['confidence'] as num?)?.toDouble() ?? 0.0,
      aiRecommendations: json['aiRecommendations'] != null
          ? List<String>.from((json['aiRecommendations'] as List).map((e) => e.toString()))
          : [],
      patientDetails: json['patientDetails'] != null
          ? PatientDetails.fromJson(Map<String, dynamic>.from(json['patientDetails']))
          : PatientDetails(
              name: 'Patient',
              age: 0,
              gender: 'Unknown',
              smokingHabit: 'Never',
              drinkingHabit: 'Never',
              symptoms: '',
            ),
    );
  }
}

class PatientDetails {
  final String name;
  final int age;
  final String gender;
  final String smokingHabit;
  final String drinkingHabit;
  final String symptoms;

  PatientDetails({
    required this.name,
    required this.age,
    required this.gender,
    required this.smokingHabit,
    required this.drinkingHabit,
    required this.symptoms,
  });

  Map<String, dynamic> toJson() => {
        'name': name,
        'age': age,
        'gender': gender,
        'smokingHabit': smokingHabit,
        'drinkingHabit': drinkingHabit,
        'symptoms': symptoms,
      };

  factory PatientDetails.fromJson(Map<String, dynamic> json) => PatientDetails(
        name: json['name']?.toString() ?? 'Patient',
        age: (json['age'] as num?)?.toInt() ?? int.tryParse(json['age']?.toString() ?? '0') ?? 0,
        gender: json['gender']?.toString() ?? 'Unknown',
        smokingHabit: json['smokingHabit']?.toString() ?? (json['smokes'] == true ? 'Current' : 'Never'),
        drinkingHabit: json['drinkingHabit']?.toString() ?? (json['usesTobacco'] == true ? 'Heavy' : 'Never'),
        symptoms: json['symptoms']?.toString() ?? '',
      );
}

class ExistingPatient {
  final String name;
  final int age;
  final String gender;
  final String smokingHabit;
  final String drinkingHabit;
  final DateTime lastScreeningDate;
  final String lastRiskLevel;
  final int totalScreenings;

  ExistingPatient({
    required this.name,
    required this.age,
    required this.gender,
    required this.smokingHabit,
    required this.drinkingHabit,
    required this.lastScreeningDate,
    required this.lastRiskLevel,
    required this.totalScreenings,
  });
}

