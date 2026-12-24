// Versioni controllate il 24/12/2026 sulle pagine ufficiali.
buildscript {
    dependencies {
        // Il compilatore Kotlin dell'Android Gradle Plugin, allineato al plugin di Compose.
        classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:2.4.21")
    }
}
plugins {
    id("com.android.application") version "9.5.3" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.4.21" apply false
}
