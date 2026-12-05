package com.orbitpro.dev

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.modules.network.NetworkingModule

private val academicAuthPaths = setOf("/auth/login", "/auth/me", "/auth/refresh", "/users/add")

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      jsMainModulePath = BuildConfig.ORBIT_METRO_ROOT,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
        },
      useDevSupport = BuildConfig.DEBUG,
    )
  }

  override fun onCreate() {
    super.onCreate()
    if (BuildConfig.FLAVOR == "academic") {
      NetworkingModule.setCustomClientBuilder { builder ->
        builder.addNetworkInterceptor { chain ->
          val request = chain.request()
          val url = request.url
          val response = chain.proceed(request)
          val academicAuth = url.isHttps && url.host == "dummyjson.com" && url.port == 443 &&
              url.encodedPath in academicAuthPaths
          // React Native fetch does not forward its redirect mode to OkHttp.
          // Removing Location at the network layer prevents any follow-up.
          if (academicAuth && response.code in 300..399) {
            response.newBuilder().removeHeader("Location").build()
          } else {
            response
          }
        }
      }
    }
    loadReactNative(this)
  }
}
