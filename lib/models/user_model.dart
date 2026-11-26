class UserModel {
  final String id;
  final String email;
  final String name;
  final String? profileImage;
  final String? phone;
  final String? password;

  UserModel({
    required this.id,
    required this.email,
    required this.name,
    this.profileImage,
    this.phone,
    this.password,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'email': email,
        'name': name,
        'profileImage': profileImage,
        'phone': phone,
        'password': password,
      };

  factory UserModel.fromJson(Map<String, dynamic> json) => UserModel(
        id: json['id'] ?? '',
        email: json['email'] ?? '',
        name: json['name'] ?? '',
        profileImage: json['profileImage'],
        phone: json['phone'],
        password: json['password'],
      );
}
