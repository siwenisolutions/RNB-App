import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

// Release signing comes from android/keystore.properties (never committed) or environment variables in CI.
val keystoreProps = Properties().apply {
    val f = rootProject.file("keystore.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
// Notifications: the key inside Firebase's own settings file (app/google-services.json). It is in every app, not a secret.
// Without the file the app builds as before, with notifications left out.
val firebaseKey = file("google-services.json").takeIf { it.exists() }?.let { Regex("\"current_key\":\\s*\"([^\"]+)\"").find(it.readText())?.groupValues?.get(1) }.orEmpty()
fun secret(name: String): String? = keystoreProps.getProperty(name) ?: System.getenv("RDL_" + name.uppercase())

android {
    namespace = "zw.co.rnbdancehalllovers.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "zw.co.rnbdancehalllovers.app"
        minSdk = 26
        targetSdk = 36
        versionCode = 16
        versionName = "1.12.0"
        buildConfigField("String", "FIREBASE_KEY", "\"$firebaseKey\"")
        buildConfigField("String", "SITE_ORIGIN", "\"https://rnbdancehalllovers.co.zw\"")
    }

    signingConfigs {
        create("release") {
            val path = secret("storeFile")
            if (path != null) {
                storeFile = file(path)
                storePassword = secret("storePassword")
                keyAlias = secret("keyAlias")
                keyPassword = secret("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (secret("storeFile") != null) signingConfig = signingConfigs.getByName("release")
        }
        debug {
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures {
        compose = true
        buildConfig = true
    }
    packaging { resources.excludes += "/META-INF/{AL2.0,LGPL2.1}" }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.lifecycle.runtime)
    implementation(libs.androidx.lifecycle.viewmodel)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.splashscreen)
    implementation(libs.androidx.browser)
    implementation(libs.androidx.datastore)
    implementation(libs.androidx.webkit)
    implementation(platform(libs.compose.bom))
    implementation(libs.compose.ui)
    implementation(libs.compose.ui.text.google.fonts)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.material.icons)
    implementation(libs.compose.ui.tooling.preview)
    debugImplementation(libs.compose.ui.tooling)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.okhttp)
    implementation(libs.coil.compose)
    implementation(libs.media3.exoplayer)
    implementation(libs.media3.ui)
    implementation(libs.maplibre)
    implementation(libs.sentry.android)
    implementation(libs.firebase.messaging)
    testImplementation(libs.junit)
}
