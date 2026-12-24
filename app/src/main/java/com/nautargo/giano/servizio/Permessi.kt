package com.nautargo.giano.servizio

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import androidx.core.content.ContextCompat

object Permessi {
    fun ha(c: Context, permesso: String) =
        ContextCompat.checkSelfPermission(c, permesso) == PackageManager.PERMISSION_GRANTED

    fun fotocamera(c: Context) = ha(c, Manifest.permission.CAMERA)
    fun notifiche(c: Context) = ha(c, Manifest.permission.POST_NOTIFICATIONS)
    fun bluetooth(c: Context) = ha(c, Manifest.permission.BLUETOOTH_CONNECT)
    fun microfono(c: Context) = ha(c, Manifest.permission.RECORD_AUDIO)
    fun video(c: Context) = ha(c, Manifest.permission.READ_MEDIA_VIDEO)
    fun posizione(c: Context) =
        ha(c, Manifest.permission.ACCESS_FINE_LOCATION) || ha(c, Manifest.permission.ACCESS_COARSE_LOCATION)
}
