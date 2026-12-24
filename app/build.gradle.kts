plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
}

// La chiave di firma arriva da fuori, mai dal codice: file e parole d'ordine in variabili d'ambiente.
val chiave: String? = System.getenv("GIANO_CHIAVE_FILE")

android {
    namespace = "com.nautargo.giano"
    compileSdk {
        version = release(37) { minorApiLevel = 2 }
    }

    defaultConfig {
        applicationId = "com.nautargo.giano"
        minSdk = 34
        targetSdk = 36
        versionCode = 2
        versionName = "0.2.0"
    }

    signingConfigs {
        if (chiave != null) create("stabile") {
            storeFile = file(chiave)
            storePassword = System.getenv("GIANO_CHIAVE_PASSWORD")
            keyAlias = "giano"
            keyPassword = System.getenv("GIANO_CHIAVE_PASSWORD")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.findByName("stabile")
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // Una sola lingua: le risorse tradotte delle librerie non servono.
    androidResources.localeFilters += "it"

    testOptions.unitTests {
        isIncludeAndroidResources = true
        // Un archivio alternativo per i file di Robolectric, dove serve: -Pspecchio=indirizzo
        all { prova ->
            providers.gradleProperty("specchio").orNull?.let { prova.systemProperty("robolectric.dependency.repo.url", it) }
            providers.gradleProperty("schermate").orNull?.let { prova.systemProperty("schermate", it) }
        }
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.activity:activity-compose:1.13.1")
    implementation("androidx.core:core-ktx:1.20.0")
    implementation("androidx.lifecycle:lifecycle-service:2.11.1")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.11.1")
    implementation("androidx.datastore:datastore-preferences:1.3.0")
    implementation("androidx.camera:camera-camera2:1.7.0")
    implementation("androidx.camera:camera-lifecycle:1.7.0")
    implementation("androidx.camera:camera-video:1.7.0")
    implementation("androidx.camera:camera-compose:1.7.0")

    testImplementation("junit:junit:4.13.2")
    // Solo per le prove delle schermate sul computer: non entra nell'app.
    testImplementation("org.robolectric:robolectric:4.18.1")
    testImplementation(platform("androidx.compose:compose-bom:2026.12.00"))
    testImplementation("androidx.compose.ui:ui-test-junit4")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
