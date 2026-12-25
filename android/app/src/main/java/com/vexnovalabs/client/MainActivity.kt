package com.vexnovalabs.client

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.lifecycle.viewmodel.compose.viewModel
import com.vexnovalabs.client.ui.navigation.VexnovaAppShell
import com.vexnovalabs.client.ui.theme.VexnovaTheme
import com.vexnovalabs.client.ui.viewmodel.MainViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            VexnovaTheme {
                val mainViewModel: MainViewModel = viewModel()
                VexnovaAppShell(viewModel = mainViewModel)
            }
        }
    }
}
