import 'package:flutter/material.dart';

class AppColors {
  static const Color primary = Color(0xFF0B8F86); // Main Teal
  static const Color primaryDark = Color(0xFF067A72); // Darker Teal
  static const Color primaryLight = Color(0xFF25B8C0); // Lighter Turquoise Teal
  
  static const Color secondary = Color(0xFF25B8C0); // Lighter accent
  
  static const Color background = Color(0xFFEEF5F4); // Mint gray for inputs and backgrounds
  static const Color surface = Colors.white;
  
  static const Color textPrimary = Color(0xFF2F3A45); // Slate gray
  static const Color textSecondary = Color(0xFF5A6B7C); // Lighter slate gray
  
  static const Color error = Color(0xFFD32F2F);
  static const Color warning = Color(0xFFF59E0B);
  static const Color success = Color(0xFF10B981);
  
  // Custom Gradient
  static const LinearGradient primaryGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [
      Color(0xFF067A72),
      Color(0xFF0B8F86),
      Color(0xFF25B8C0),
    ],
  );
}
