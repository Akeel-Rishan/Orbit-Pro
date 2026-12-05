package com.orbitpro.dev

import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory

class MainActivity : ReactActivity() {

  override fun onCreate(savedInstanceState: Bundle?) {
    if (BuildConfig.FLAVOR == "academic") {
      supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
    }
    super.onCreate(savedInstanceState)
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "OrbitPro"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      object : DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled) {
        override fun getLaunchOptions(): Bundle = Bundle().apply {
          putBundle("orbitBuild", Bundle().apply {
            putString("variant", BuildConfig.FLAVOR)
            putString("environment", BuildConfig.ORBIT_ENVIRONMENT)
            putString("buildType", BuildConfig.BUILD_TYPE)
            putString("applicationId", packageName)
            putBoolean("authRefreshRedirectGuard", BuildConfig.FLAVOR == "academic")
          })
        }
      }
}
