import {
  createRouter,
  createWebHashHistory,
  type RouteRecordRaw,
  type Router,
  type RouterHistory,
} from 'vue-router';
import NotFoundView from './views/NotFoundView.vue';
import ProjectsView from './views/ProjectsView.vue';
import ShowcaseView from './views/ShowcaseView.vue';

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: ShowcaseView },
  { path: '/projects', name: 'projects', component: ProjectsView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
];

/** Create the app router (tests pass a memory history). */
export function createAppRouter(history: RouterHistory = createWebHashHistory()): Router {
  return createRouter({ history, routes });
}

export const router = createAppRouter();
