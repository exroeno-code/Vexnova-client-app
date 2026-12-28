import React, { useState } from 'react';
import { Check, Copy, ShieldCheck, Smartphone } from 'lucide-react';
import type { DataViewState } from '../domain/models';
import { VexnovaLogoMark } from './VexnovaUI';

type InspectorTab = 'theme' | 'navigation' | 'repositories' | 'supabase';

const KOTLIN_SNIPPETS: Record<InspectorTab, { label: string; path: string; code: string }> = {
  theme: {
    label: 'Theme.kt',
    path: 'android/app/src/main/java/com/vexnovalabs/client/ui/theme/Theme.kt',
    code: `// White, Golden & Black theme tokens (Theme.kt)
val Obsidian = Color(0xFF050505)
val SurfaceDark = Color(0xFF0D0D0D)
val SurfaceElevated = Color(0xFF141414)
val OutlineSubtle = Color(0xFF2B2820)

val BrandGold = Color(0xFFD4AF37)
val BrandGoldHover = Color(0xFFB8962E)
val BrandChampagne = Color(0xFFF0D57A)
val BrandAntiqueGold = Color(0xFFC59B27)
val BrandGoldSoft = Color(0xFFE5C76B)
val OutlineStrong = Color(0x47D4AF37)
val StateSuccess = Color(0xFF10B981)

val InkPrimary = Color(0xFFFFFFFF)
val InkMuted = Color(0xFFA8A294)`,
  },
  navigation: {
    label: 'NavHost.kt',
    path: 'android/app/src/main/java/com/vexnovalabs/client/ui/navigation/VexnovaNavHost.kt',
    code: `sealed class VexnovaRoute(val route: String) {
    data object Welcome : VexnovaRoute("welcome")
    data object Home : VexnovaRoute("home")
    data object Projects : VexnovaRoute("projects")
    data object ProjectDetail : VexnovaRoute("projects/{projectId}")
    data object Services : VexnovaRoute("services")
    data object ServiceDetail : VexnovaRoute("services/{divisionId}")
    data object Requests : VexnovaRoute("requests")
    data object Support : VexnovaRoute("support")
    data object TicketDetail : VexnovaRoute("support/{ticketId}")
    data object Notifications : VexnovaRoute("notifications")
    data object Billing : VexnovaRoute("billing?section={section}")
    data object Team : VexnovaRoute("team")
    data object Account : VexnovaRoute("account")
}

// 5-item Material 3 bottom navigation bar:
// Home · Projects · Services · Requests · Account`,
  },
  repositories: {
    label: 'Repositories.kt',
    path: 'android/app/src/main/java/com/vexnovalabs/client/domain/repository/Repositories.kt',
    code: `interface ProfileRepository {
    // SELECT (user_id, display_name) only — created_at is not granted
    suspend fun getProfile(userId: String): Result<CustomerProfile>
    // UPDATE (display_name) only — normalized, max 80 chars
    suspend fun updateDisplayName(userId: String, displayName: String): Result<CustomerProfile>
}

interface ProjectRepository {
    fun observeProjects(userId: String): Flow<List<Project>>
    suspend fun getProjectById(projectId: String): Result<Project>
}

interface ServiceRequestRepository {
    fun observeRequests(userId: String): Flow<List<ServiceRequest>>
    suspend fun createRequest(userId: String, input: NewServiceRequestInput): Result<ServiceRequest>
}

interface SupportRepository {
    fun observeTickets(userId: String): Flow<List<SupportTicket>>
    suspend fun createTicket(userId: String, input: NewSupportTicketInput): Result<SupportTicket>
    suspend fun replyToTicket(ticketId: String, message: String, senderName: String): Result<SupportTicket>
}`,
  },
  supabase: {
    label: 'RLS Contract',
    path: 'android/docs/SUPABASE_INTEGRATION.md',
    code: `Verified existing table (Vexnova-home migrations 0000 & 0001):
  public.profiles
    - user_id uuid PK -> auth.users(id) ON DELETE CASCADE
    - display_name text NOT NULL DEFAULT '' CHECK (char_length <= 80)
    - created_at timestamptz (DB-controlled; NOT granted for SELECT/UPDATE)
  Grants:
    - SELECT (user_id, display_name) TO authenticated
    - INSERT (user_id, display_name) TO authenticated
    - UPDATE (display_name) TO authenticated
    - REVOKE ALL FROM anon
  RLS: user_id = (select auth.uid())

Auth contract (PKCE):
  - Google OAuth + passwordless email OTP (signInWithOtp)
  - Public env vars only: SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY
  - NEVER embed service_role key or Turnstile secret in Android code`,
  },
};

interface AndroidBlueprintPanelProps {
  currentViewLabel: string;
  viewState: DataViewState;
  isAuthenticated: boolean;
  onChangeViewState: (state: DataViewState) => void;
  onQuickJump: (target: string) => void;
}

export function AndroidBlueprintPanel({
  currentViewLabel,
  viewState,
  isAuthenticated,
  onChangeViewState,
  onQuickJump,
}: AndroidBlueprintPanelProps) {
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('theme');
  const [copied, setCopied] = useState(false);

  const snippet = KOTLIN_SNIPPETS[inspectorTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const quickRoutes = [
    { id: 'welcome', label: 'Welcome / Auth' },
    { id: 'home', label: 'Home' },
    { id: 'projects', label: 'Projects' },
    { id: 'services', label: 'Services' },
    { id: 'requests', label: 'Requests' },
    { id: 'support', label: 'Support' },
    { id: 'billing', label: 'Billing' },
    { id: 'team', label: 'Team' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'account', label: 'Account' },
  ];

  const dataStates: { id: DataViewState; label: string }[] = [
    { id: 'default', label: 'Default' },
    { id: 'loading', label: 'Loading' },
    { id: 'empty', label: 'Empty' },
    { id: 'error', label: 'Error' },
  ];

  return (
    <aside className="flex flex-col justify-between gap-6 w-full max-w-[540px] py-2">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <VexnovaLogoMark size={34} />
          <div>
            <h1 className="font-display text-[22px] font-semibold text-[#FFFFFF] tracking-[-0.02em] leading-tight">
              VEXNOVA CLIENT
            </h1>
            <p className="text-xs text-[#9E9788]">
              Interactive preview · Native Kotlin Android project in /android
            </p>
          </div>
        </div>

        <p className="text-[14px] leading-relaxed text-[#D6D1C4]">
          Your business. Your projects. One place. Explore the full Milestone 1 customer experience in the interactive device frame, or inspect the matching Kotlin and Jetpack Compose architecture below.
        </p>

        {/* Active View & Data State Controls */}
        <div className="rounded-2xl bg-[#0D0D0D] border border-[#2B2820] p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#A8A294]">
              <Smartphone className="w-4 h-4 text-[#F0D57A]" />
              <span>Active screen:</span>
              <span className="text-[#FFFFFF] font-medium">{currentViewLabel}</span>
            </div>
            <span className="text-[11px] text-[#9E9788] whitespace-nowrap">
              {isAuthenticated ? 'Signed in (sample)' : 'Signed out'}
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-medium text-[#9E9788]">Jump to screen</p>
            <div className="flex flex-wrap gap-1.5">
              {quickRoutes.map((route) => (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => onQuickJump(route.id)}
                  className="min-h-[36px] px-3 rounded-lg bg-[#141414] border border-[#2B2820] text-xs text-[#E4E2DC] hover:bg-[#1C1C1A] hover:border-[#D4AF37]/40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {route.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#2B2820]">
            <p className="text-[11px] font-medium text-[#9E9788]">
              Simulate screen state
            </p>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#141414] border border-[#2B2820]">
              {dataStates.map((st) => {
                const active = viewState === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeViewState(st.id)}
                    className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#D4AF37] text-[#050505]'
                        : 'text-[#A8A294] hover:text-[#FFFFFF]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Native Android Kotlin Source Preview */}
        <div className="rounded-2xl bg-[#0D0D0D] border border-[#2B2820] overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#2B2820]">
            <div
              className="flex items-center gap-1 overflow-x-auto"
              role="tablist"
              aria-label="Android source snippets"
            >
              {(Object.keys(KOTLIN_SNIPPETS) as InspectorTab[]).map((key) => {
                const active = inspectorTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setInspectorTab(key)}
                    className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37] text-[#050505]'
                        : 'text-[#A8A294] hover:text-[#FFFFFF]'
                    }`}
                  >
                    {KOTLIN_SNIPPETS[key].label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[36px] px-2.5 rounded-lg text-[11px] font-medium text-[#E4E2DC] hover:text-[#FFFFFF] hover:bg-[#1C1C1A] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div className="px-4 py-2 border-b border-[#2B2820] text-[11px] font-mono text-[#A8A294] truncate">
            {snippet.path}
          </div>
          <pre className="p-4 text-[11.5px] leading-[1.6] font-mono text-[#E4E2DC] overflow-x-auto max-h-[260px] vex-scroll">
            <code>{snippet.code}</code>
          </pre>
        </div>
      </div>

      {/* Security Footer Note */}
      <div className="flex items-start gap-2.5 text-xs text-[#A8A294] pt-2 border-t border-[#2B2820]">
        <ShieldCheck className="w-4 h-4 text-[#F0D57A] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Package <span className="font-mono text-[#D6D1C4]">com.vexnovalabs.client</span> · Min SDK 26 · Interface-only sample repositories ready for your existing Supabase project with zero exposed privileged keys.
        </p>
      </div>
    </aside>
  );
}
