package com.vexnovalabs.client.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

// Aligned with Vexnova-home/src/styles.css dark palette tokens
val Obsidian = Color(0xFF0A0A0A)         // oklch(0.145 0 0)
val SurfaceDark = Color(0xFF121214)
val SurfaceElevated = Color(0xFF17171A)  // oklch(0.218 0 0)
val SurfaceHigh = Color(0xFF1F1F23)
val OutlineSubtle = Color(0xFF27272A)    // oklch(0.274 0.005 286)
val OutlineStrong = Color(0x24FFFFFF)

val InkPrimary = Color(0xFFFAFAFA)       // oklch(0.985 0 0)
val InkSecondary = Color(0xFFD4D4D8)
val InkMuted = Color(0xFFA1A1AA)         // oklch(0.712 0.013 286.1)

val BrandViolet = Color(0xFF7C3AED)      // oklch(0.541 0.247 293)
val BrandVioletSoft = Color(0xFFA78BFA)
val BrandCobalt = Color(0xFF2563EB)      // oklch(0.546 0.215 262.9)
val BrandCobaltSoft = Color(0xFF60A5FA)

val StateSuccess = Color(0xFF10B981)     // oklch(0.596 0.127 163.2)
val StateWarning = Color(0xFFFBBF24)
val StateDanger = Color(0xFFF87171)

private val VexnovaColorScheme = darkColorScheme(
    primary = BrandViolet,
    onPrimary = Color.White,
    primaryContainer = Color(0x337C6AE6),
    onPrimaryContainer = BrandVioletSoft,
    secondary = BrandCobalt,
    onSecondary = Color.White,
    background = Obsidian,
    onBackground = InkPrimary,
    surface = SurfaceDark,
    onSurface = InkPrimary,
    surfaceVariant = SurfaceElevated,
    onSurfaceVariant = InkSecondary,
    outline = OutlineSubtle,
    outlineVariant = OutlineStrong,
    error = StateDanger,
    onError = Obsidian
)

val VexnovaTypography = Typography(
    headlineLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 28.sp,
        lineHeight = 33.sp,
        letterSpacing = (-0.4).sp,
        color = InkPrimary
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 24.sp,
        lineHeight = 29.sp,
        letterSpacing = (-0.3).sp,
        color = InkPrimary
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 18.sp,
        lineHeight = 23.sp,
        color = InkPrimary
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 15.sp,
        lineHeight = 20.sp,
        color = InkPrimary
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 21.sp,
        color = InkSecondary
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 19.sp,
        color = InkSecondary
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 12.sp,
        lineHeight = 16.sp,
        color = InkMuted
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        color = InkMuted
    )
)

@Composable
fun VexnovaTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = VexnovaColorScheme,
        typography = VexnovaTypography,
        content = content
    )
}
