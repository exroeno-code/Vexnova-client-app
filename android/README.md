# VEXNOVA CLIENT — Native Android Project (Milestone 1)

Official customer-facing Android application for **VEXNOVA LABS**.
*Your business. Your projects. One place.*

## Architecture
- **Package**: `com.vexnovalabs.client`
- **Minimum SDK**: `26` (Target SDK `35`)
- **UI**: Kotlin + Jetpack Compose + Material 3 (dark obsidian/charcoal palette)
- **State**: MVVM + Kotlin Coroutines + `StateFlow`
- **Navigation**: Navigation Compose with 5 bottom destinations (`Home`, `Projects`, `Services`, `Requests`, `Account`)
- **Data Layer**: Repository pattern with clearly labeled sample implementations ready for Milestone 2 Supabase integration

## Opening in Android Studio
1. Open the `/android` directory directly in Android Studio (Ladybug or newer).
2. Let Gradle sync using the included version catalog (`gradle/libs.versions.toml`).
3. Run the `app` configuration on any API 26+ emulator or physical device.

## Important Milestone 1 Boundaries
- All customer records shown are **clearly labeled illustrative sample data**.
- No Supabase migrations are created or applied automatically.
- No privileged credentials or service-role keys exist anywhere in this codebase.
- See `docs/SUPABASE_INTEGRATION.md` for the Milestone 2 connection plan preserving the existing `public.profiles` table.
