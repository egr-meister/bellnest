# BellNest ProGuard / R8 rules
# Standard Android R8 optimization only. No third-party obfuscation tooling.

# React Native / Hermes
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

# Expo modules
-keep class expo.modules.** { *; }

# react-native-svg
-keep public class com.horcrux.svg.** { *; }

# Keep annotations used by reflection
-keepattributes *Annotation*

# Suppress notes for missing optional classes
-dontwarn okio.**
-dontwarn javax.annotation.**
