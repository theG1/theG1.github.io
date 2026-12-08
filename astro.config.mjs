import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import swup from "@swup/astro";
import expressiveCode from "astro-expressive-code";
import icon from "astro-icon";
import { defineConfig } from "astro/config";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeComponents from "rehype-components"; /* Render the custom directive content */
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive"; /* Handle directives */
import remarkGithubAdmonitionsToDirectives from "remark-github-admonitions-to-directives";
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";
import { expressiveCodeConfig } from "./src/config.ts";
import { pluginLanguageBadge } from "./src/plugins/expressive-code/language-badge.ts";
import { AdmonitionComponent } from "./src/plugins/rehype-component-admonition.mjs";
import { GithubCardComponent } from "./src/plugins/rehype-component-github-card.mjs";
import { parseDirectiveNode } from "./src/plugins/remark-directive-rehype.js";
import { remarkExcerpt } from "./src/plugins/remark-excerpt.js";
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";
import { pluginCustomCopyButton } from "./src/plugins/expressive-code/custom-copy-button.js";

// https://astro.build/config
export default defineConfig({
	site: "https://theg1.github.io/",
	base: "/",
	trailingSlash: "always",
	// 이전 Starlight 주소 → 새 글 주소 (외부 링크·검색 유입 보존)
	redirects: {
		"/ai": "/archive/",
		"/ai/01-dev-setup": "/posts/ai/01-dev-setup/",
		"/ai/02-wsl2": "/posts/ai/02-wsl2/",
		"/ai/03-docker": "/posts/ai/03-docker/",
		"/ai/04-claude-code": "/posts/ai/04-claude-code/",
		"/ai/05-nvm": "/posts/ai/05-nvm/",
		"/ai/06-super-claude": "/posts/ai/06-super-claude/",
		"/ai/07-python-app": "/posts/ai/07-python-app/",
		"/ai/08-app-dev": "/posts/ai/08-app-dev/",
		"/ai/09-docker-build": "/posts/ai/09-docker-build/",
		"/ai/10-container-misc": "/posts/ai/10-container-misc/",
		"/ai/11-container-k8s": "/posts/ai/11-container-k8s/",
		"/ai/12-dev-basics": "/posts/ai/12-dev-basics/",
		"/ai/13-git-github": "/posts/ai/13-git-github/",
		"/cloud": "/archive/",
		"/cloud/child1": "/archive/",
		"/k8s": "/archive/",
		"/k8s/k8s-install": "/archive/",
		"/k8s/k8s-setup": "/archive/",
		"/openshift": "/archive/",
		"/openshift/00-intro": "/archive/",
		"/openshift/01-course-orientation": "/posts/openshift/01-course-orientation/",
		"/openshift/02-yaml-guide": "/posts/openshift/02-yaml-guide/",
		"/openshift/03-intro-k8s-openshift": "/posts/openshift/03-intro-k8s-openshift/",
		"/openshift/04-openshift-components": "/posts/openshift/04-openshift-components/",
		"/openshift/05-web-console": "/posts/openshift/05-web-console/",
		"/openshift/06-architecture": "/posts/openshift/06-architecture/",
		"/openshift/07-cluster-monitoring": "/posts/openshift/07-cluster-monitoring/",
		"/openshift/08-cli": "/posts/openshift/08-cli/",
		"/openshift/09-resource-inspection": "/posts/openshift/09-resource-inspection/",
		"/openshift/10-cluster-status": "/posts/openshift/10-cluster-status/",
		"/openshift/11-containers-pods": "/posts/openshift/11-containers-pods/",
		"/openshift/12-container-image-inspection": "/posts/openshift/12-container-image-inspection/",
		"/openshift/13-pod-troubleshooting": "/posts/openshift/13-pod-troubleshooting/",
		"/openshift/14-managed-networked-apps": "/posts/openshift/14-managed-networked-apps/",
		"/openshift/15-workload-api": "/posts/openshift/15-workload-api/",
		"/openshift/16-pod-service-network": "/posts/openshift/16-pod-service-network/",
		"/openshift/17-app-scaling-exposure": "/posts/openshift/17-app-scaling-exposure/",
		"/openshift/18-app-config-storage": "/posts/openshift/18-app-config-storage/",
		"/openshift/19-persistent-volume": "/posts/openshift/19-persistent-volume/",
		"/openshift/20-storage-class": "/posts/openshift/20-storage-class/",
		"/openshift/21-statefulset-storage": "/posts/openshift/21-statefulset-storage/",
		"/openshift/22-app-reliability": "/posts/openshift/22-app-reliability/",
		"/openshift/23-health-probes": "/posts/openshift/23-health-probes/",
		"/openshift/24-capacity-reservation": "/posts/openshift/24-capacity-reservation/",
		"/openshift/25-capacity-limits": "/posts/openshift/25-capacity-limits/",
		"/openshift/26-autoscaling": "/posts/openshift/26-autoscaling/",
		"/openshift/27-app-update-management": "/posts/openshift/27-app-update-management/",
		"/openshift/28-image-config-update": "/posts/openshift/28-image-config-update/",
		"/openshift/29-image-streams": "/posts/openshift/29-image-streams/",
		"/openshift/30-image-change-triggers": "/posts/openshift/30-image-change-triggers/",
		"/shell": "/archive/",
		"/shell/shell-basic": "/posts/shell/shell-basic/",
	},
	integrations: [
		tailwind({
			nesting: true,
		}),
		swup({
			theme: false,
			animationClass: "transition-swup-", // see https://swup.js.org/options/#animationselector
			// the default value `transition-` cause transition delay
			// when the Tailwind class `transition-all` is used
			containers: ["main", "#toc"],
			smoothScrolling: true,
			cache: true,
			preload: true,
			accessibility: true,
			updateHead: true,
			updateBodyClass: false,
			globalInstance: true,
		}),
		icon({
			include: {
				"preprocess: vitePreprocess(),": ["*"],
				"fa6-brands": ["*"],
				"fa6-regular": ["*"],
				"fa6-solid": ["*"],
			},
		}),
		expressiveCode({
			themes: [expressiveCodeConfig.theme, expressiveCodeConfig.theme],
			plugins: [
				pluginCollapsibleSections(),
				pluginLineNumbers(),
				pluginLanguageBadge(),
				pluginCustomCopyButton()
			],
			defaultProps: {
				wrap: true,
				overridesByLang: {
					'shellsession': {
						showLineNumbers: false,
					},
				},
			},
			styleOverrides: {
				codeBackground: "var(--codeblock-bg)",
				borderRadius: "0.75rem",
				borderColor: "none",
				codeFontSize: "0.875rem",
				codeFontFamily: "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
				codeLineHeight: "1.5rem",
				frames: {
					editorBackground: "var(--codeblock-bg)",
					terminalBackground: "var(--codeblock-bg)",
					terminalTitlebarBackground: "var(--codeblock-topbar-bg)",
					editorTabBarBackground: "var(--codeblock-topbar-bg)",
					editorActiveTabBackground: "none",
					editorActiveTabIndicatorBottomColor: "var(--primary)",
					editorActiveTabIndicatorTopColor: "none",
					editorTabBarBorderBottomColor: "var(--codeblock-topbar-bg)",
					terminalTitlebarBorderBottomColor: "none"
				},
				textMarkers: {
					delHue: 0,
					insHue: 180,
					markHue: 250
				}
			},
			frames: {
				showCopyToClipboardButton: false,
			}
		}),
        svelte(),
		sitemap(),
	],
	markdown: {
		remarkPlugins: [
			remarkMath,
			remarkReadingTime,
			remarkExcerpt,
			remarkGithubAdmonitionsToDirectives,
			remarkDirective,
			remarkSectionize,
			parseDirectiveNode,
		],
		rehypePlugins: [
			rehypeKatex,
			rehypeSlug,
			[
				rehypeComponents,
				{
					components: {
						github: GithubCardComponent,
						note: (x, y) => AdmonitionComponent(x, y, "note"),
						tip: (x, y) => AdmonitionComponent(x, y, "tip"),
						important: (x, y) => AdmonitionComponent(x, y, "important"),
						caution: (x, y) => AdmonitionComponent(x, y, "caution"),
						warning: (x, y) => AdmonitionComponent(x, y, "warning"),
					},
				},
			],
			[
				rehypeAutolinkHeadings,
				{
					behavior: "append",
					properties: {
						className: ["anchor"],
					},
					content: {
						type: "element",
						tagName: "span",
						properties: {
							className: ["anchor-icon"],
							"data-pagefind-ignore": true,
						},
						children: [
							{
								type: "text",
								value: "#",
							},
						],
					},
				},
			],
		],
	},
	vite: {
		build: {
			rollupOptions: {
				onwarn(warning, warn) {
					// temporarily suppress this warning
					if (
						warning.message.includes("is dynamically imported by") &&
						warning.message.includes("but also statically imported by")
					) {
						return;
					}
					warn(warning);
				},
			},
		},
	},
});
