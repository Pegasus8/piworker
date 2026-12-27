import { createRouter, createWebHistory } from 'vue-router'
import FlowsView from '@/views/FlowsView.vue'
import EditorView from '@/views/EditorView.vue'
import { useAuthStore } from '@/stores/auth'
import type { Messages } from '@/i18n'

declare module 'vue-router' {
  interface RouteMeta {
    // Use translated page labels to keep flow names and draft IDs out of tab titles.
    title?: (m: Messages) => string
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/account', name: 'account', component: () => import('@/views/AccountView.vue'), meta: { requiresAuth: true, title: m => m.auth.account.title } },
    // Agent access (MCP): tokens and grants, the approval queue, the drafts
    // agents wrote (review, approve, reject) and the audit log.
    { path: '/agents', name: 'agents', component: () => import('@/views/AgentAccessView.vue'), meta: { requiresAuth: true, title: m => m.agents.nav.title } },
    { path: '/agents/approvals', name: 'agent-approvals', component: () => import('@/views/ApprovalsView.vue'), meta: { requiresAuth: true, title: m => m.agents.approvals.title } },
    { path: '/agents/drafts', name: 'agent-drafts', component: () => import('@/views/DraftsView.vue'), meta: { requiresAuth: true, title: m => m.drafts.list.title } },
    { path: '/agents/drafts/:id', name: 'agent-draft', component: () => import('@/views/DraftReviewView.vue'), meta: { requiresAuth: true, title: m => m.nav.draftReview } },
    { path: '/agents/audit', name: 'agent-audit', component: () => import('@/views/AuditView.vue'), meta: { requiresAuth: true, title: m => m.agents.audit.title } },
    // Zigbee2MQTT networks of the broker connections: devices, readings, permit join.
    { path: '/zigbee', name: 'zigbee', component: () => import('@/views/ZigbeeView.vue'), meta: { requiresAuth: true, title: m => m.nav.devices } },
    // Automatic backups and restore (ADR-0032).
    { path: '/backups', name: 'backups', component: () => import('@/views/BackupsView.vue'), meta: { requiresAuth: true, title: m => m.backups.title } },
    // Public: reachable from the login page and the HTTP warning.
    { path: '/trust', name: 'trust', component: () => import('@/views/TrustView.vue'), meta: { requiresAuth: false, title: m => m.trust.title } },
    {
      path: '/',
      name: 'flows',
      component: FlowsView,
      meta: { requiresAuth: true, title: m => m.flows.title }
    },
    {
      path: '/editor/:id?',
      name: 'editor',
      component: EditorView,
      meta: { requiresAuth: true, title: m => m.nav.editor }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false, title: m => m.nav.accountAccess }
    }
  ]
})

// Navigation guard for authentication
router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login with return URL
    next({
      name: 'login',
      query: { redirect: to.fullPath }
    })
  } else if (to.name === 'login' && authStore.isAuthenticated) {
    // Already authenticated, redirect to home
    next({ name: 'flows' })
  } else {
    next()
  }
})

export default router
