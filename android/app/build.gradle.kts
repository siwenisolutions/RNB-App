import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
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
        versionCode = 19
        versionName = "2.0.0"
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
        buildConfig = true
    }
    packaging { resources.excludes += "/META-INF/{AL2.0,LGPL2.1}" }
}

// The web app's own files, packed into the app, and the bridge between it and the phone.
val webFiles by tasks.registering(Sync::class) {
    from("../../public") { exclude("_headers") }
    from("../../phone") { into("phone") }
    into(layout.buildDirectory.dir("web"))
}
android.sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("web"))
tasks.named("preBuild") { dependsOn(webFiles) }

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity)
    implementation(libs.androidx.splashscreen)
    implementation(libs.androidx.browser)
    implementation(libs.androidx.webkit)
    implementation(libs.sentry.android)
    implementation(libs.androidx.fragment) // notifications bring an older one that the store check refuses
    implementation(libs.firebase.messaging)
}
