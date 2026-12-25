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

// White, Golden, and Black luxury palette
val Obsidian = Color(0xFF050505)
val SurfaceDark = Color(0xFF0D0D0D)
val SurfaceElevated = Color(0xFF141414)
val SurfaceHigh = Color(0xFF1C1C1A)
val OutlineSubtle = Color(0xFF2B2820)
val OutlineStrong = Color(0x47D4AF37)

val InkPrimary = Color(0xFFFFFFFF)
val InkSecondary = Color(0xFFE4E2DC)
val InkMuted = Color(0xFFA8A294)

val BrandViolet = Color(0xFFD4AF37)      // Classic metallic gold primary accent
val BrandVioletSoft = Color(0xFFF0D57A)  // Soft champagne gold highlight
val BrandCobalt = Color(0xFFC59B27)      // Burnished gold secondary accent
val BrandCobaltSoft = Color(0xFFE5C76B)

val StateSuccess = Color(0xFF10B981)
val StateWarning = Color(0xFFFBBF24)
val StateDanger = Color(0xFFF87171)

private val VexnovaColorScheme = darkColorScheme(
    primary = BrandViolet,
    onPrimary = Obsidian,
    primaryContainer = Color(0x33D4AF37),
    onPrimaryContainer = BrandVioletSoft,
    secondary = BrandCobalt,
    onSecondary = Obsidian,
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
