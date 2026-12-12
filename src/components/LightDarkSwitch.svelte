<script lang="ts">
import { setAppearance } from "@utils/setting-utils";

function toggleScheme() {
	setAppearance(
		document.documentElement.classList.contains("dark") ? "day" : "night",
	);
}
</script>

<button type="button" id="scheme-switch" class="btn-plain scale-animation rounded-lg h-11 w-11 active:scale-90"
    title="切换浅色 / 深色，自动模式见显示设置" onclick={toggleScheme}>
    <span class="sr-only dark:hidden">切换到星夜深色模式</span>
    <span class="sr-only hidden dark:block">切换到白昼浅色模式</span>
    <svg class="dark:hidden" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z" stroke-linejoin="round"/>
    </svg>
    <svg class="hidden dark:block" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="4"/>
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" stroke-linecap="round"/>
    </svg>
</button>
