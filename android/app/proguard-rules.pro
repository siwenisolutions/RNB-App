# kotlinx.serialization: keep generated serializers for the API models.
-keepattributes *Annotation*, InnerClasses
# Crash reports need real line numbers.
-keepattributes SourceFile, LineNumberTable
-dontnote kotlinx.serialization.**
-keepclassmembers class zw.co.rnbdancehalllovers.app.data.** {
    *** Companion;
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class zw.co.rnbdancehalllovers.app.data.**$$serializer { *; }
# MapLibre uses JNI.
-keep class org.maplibre.** { *; }
-dontwarn org.maplibre.**
# OkHttp platform classes.
-dontwarn okhttp3.internal.platform.**
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**
