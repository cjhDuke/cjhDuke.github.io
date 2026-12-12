<script lang="ts">
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import Icon from "@iconify/svelte";
import {
	applyReadingOptions,
	getAppearance,
	getDefaultHue,
	getHue,
	readReadingOptions,
	setAppearance,
	setHue,
} from "@utils/setting-utils";
import { onMount } from "svelte";
import { siteConfig } from "@/config";
import { getIsland, setFox } from "@/lib/island/state";
import { readSky, saveSky } from "@/lib/sky/preferences";

let activeTab: "appearance" | "reading" | "island" = "appearance";
let fox = true;
let sky = readSky();
let appearance = getAppearance();
let reading = readReadingOptions();

function syncAppearance() {
	appearance = getAppearance();
	sky = readSky();
}

onMount(() => {
	const syncFox = () => {
		fox = getIsland().visible;
	};
	syncFox();
	window.addEventListener("island:change", syncFox);
	return () => window.removeEventListener("island:change", syncFox);
});

onMount(() => {
	window.addEventListener("sky:change", syncAppearance);
	return () => window.removeEventListener("sky:change", syncAppearance);
});

function updateSky(event: Event) {
	if (
		event.target instanceof HTMLSelectElement &&
		event.target.name === "appearance"
	) {
		setAppearance(appearance);
		return;
	}
	saveSky(sky);
	window.dispatchEvent(new CustomEvent("sky:change", { detail: { ...sky } }));
}

function resetDisplay() {
	setFox(true);
	sky = {
		skyTime: "auto",
		motion: "auto",
		seasonal: true,
		clicks: false,
		parallax: true,
	};
	saveSky(sky);
	setAppearance("auto");
	reading = { size: 17, plane: false };
	applyReadingOptions(reading.size, reading.plane);
	resetHue();
}

let hue = getHue();
const defaultHue = getDefaultHue();

function resetHue() {
	hue = getDefaultHue();
}

$: if (hue || hue === 0) {
	setHue(hue);
}
</script>

<div id="display-setting" class="float-panel float-panel-closed absolute transition-all w-80 right-4 px-4 py-4">
    <div class="settings-tabs" role="tablist" aria-label="显示设置分类">
        <button type="button" role="tab" aria-selected={activeTab === "appearance"} class:active={activeTab === "appearance"} on:click={() => (activeTab = "appearance")}>外观</button>
        <button type="button" role="tab" aria-selected={activeTab === "reading"} class:active={activeTab === "reading"} on:click={() => (activeTab = "reading")}>阅读</button>
        <button type="button" role="tab" aria-selected={activeTab === "island"} class:active={activeTab === "island"} on:click={() => (activeTab = "island")}>浮空岛</button>
    </div>

    <div role="tabpanel" hidden={activeTab !== "appearance"}>
        {#if siteConfig.banner.enable}
            <fieldset class="text-neutral-800 dark:text-neutral-100" on:change={updateSky}>
                <legend>外观与天空</legend>
                <label>主题联动
                    <select name="appearance" bind:value={appearance}>
                        <option value="auto">随当地时间</option>
                        <option value="system">跟随系统</option>
                        <option value="dawn">清晨 · 浅色</option>
                        <option value="day">白昼 · 浅色</option>
                        <option value="dusk">黄昏 · 深色</option>
                        <option value="night">星夜 · 深色</option>
                    </select>
                </label>
                <label>动效质量
                    <select bind:value={sky.motion}>
                        <option value="auto">自动</option>
                        <option value="full">完整</option>
                        <option value="light">轻量</option>
                        <option value="static">静态</option>
                    </select>
                </label>
                <label>鼠标视差<input type="checkbox" bind:checked={sky.parallax} /></label>
                <label>四季飘落<input type="checkbox" bind:checked={sky.seasonal} /></label>
                <label>点击星光<input type="checkbox" bind:checked={sky.clicks} /></label>
                <p>以上三项用于完整动效。文章页的天空保持静态，系统减少动效设置优先。</p>
            </fieldset>
        {/if}
        {#if !siteConfig.themeColor.fixed}
        <div class="flex flex-row gap-2 mb-3 mt-4 items-center justify-between">
            <div class="flex gap-2 font-bold text-lg text-neutral-900 dark:text-neutral-100 transition relative ml-3
                before:w-1 before:h-4 before:rounded-md before:bg-[var(--primary)]
                before:absolute before:-left-3 before:top-[0.33rem]"
            >
                {i18n(I18nKey.themeColor)}
                <button aria-label="Reset to Default" class="btn-regular w-7 h-7 rounded-md  active:scale-90 will-change-transform"
                        class:opacity-0={hue === defaultHue} class:pointer-events-none={hue === defaultHue} on:click={resetHue}>
                    <div class="text-[var(--btn-content)]">
                        <Icon icon="fa6-solid:arrow-rotate-left" class="text-[0.875rem]"></Icon>
                    </div>
                </button>
            </div>
            <div class="flex gap-1">
                <div id="hueValue" class="transition bg-[var(--btn-regular-bg)] w-10 h-7 rounded-md flex justify-center
                font-bold text-sm items-center text-[var(--btn-content)]">
                    {hue}
                </div>
            </div>
        </div>
        <div class="w-full h-6 px-1 bg-[oklch(0.80_0.10_0)] dark:bg-[oklch(0.70_0.10_0)] rounded select-none">
            <input aria-label={i18n(I18nKey.themeColor)} type="range" min="0" max="360" bind:value={hue}
                   class="slider" id="colorSlider" step="5" style="width: 100%">
        </div>
        {/if}
    </div>

    <div role="tabpanel" hidden={activeTab !== "reading"}>
        <fieldset class="text-neutral-800 dark:text-neutral-100" on:change={() => applyReadingOptions(reading.size, reading.plane)}>
            <legend>阅读</legend>
            <label>正文字号
                <select bind:value={reading.size}>
                    {#each [15,16,17,18,19,20,21,22] as size}
                        <option value={size}>{size} px</option>
                    {/each}
                </select>
            </label>
            <label>进度条小飞机<input type="checkbox" bind:checked={reading.plane} /></label>
        </fieldset>
    </div>

    <div role="tabpanel" hidden={activeTab !== "island"}>
        <fieldset class="text-neutral-800 dark:text-neutral-100">
            <legend>浮空岛</legend>
            <p>按反引号键（&#96;）打开终端。游戏和实验中快捷键停用。</p>
            <label>显示云狐<input type="checkbox" data-fox-toggle checked={fox} on:change={event => setFox(event.currentTarget.checked)} /></label>
            <div class="flex gap-2 mt-2">
                <button type="button" class="btn-regular flex-1 rounded-lg py-2" data-island-terminal>岛屿终端</button>
                <button type="button" class="btn-regular flex-1 rounded-lg py-2" data-island-book>彩蛋手册</button>
            </div>
        </fieldset>
    </div>

    <button type="button" class="btn-regular w-full rounded-lg h-10 mt-3" on:click={resetDisplay}>恢复默认设置</button>
</div>


<style lang="stylus">
    #display-setting
      max-width calc(100vw - 2rem)
      max-height calc(100dvh - 5.5rem)
      overflow-y auto
      overscroll-behavior contain
      &.float-panel-closed
        visibility hidden
      .settings-tabs
        display grid
        grid-template-columns repeat(3, 1fr)
        gap .25rem
        padding .25rem
        margin-bottom .85rem
        border-radius .75rem
        background var(--btn-regular-bg)
        button
          border 0
          border-radius .55rem
          padding .42rem .5rem
          font-size .85rem
          font-weight 650
          color var(--btn-content)
          opacity .72
          cursor pointer
          transition background .16s ease, color .16s ease, opacity .16s ease
          &:hover
            opacity 1
          &.active
            background var(--card-bg)
            color var(--primary)
            opacity 1
            box-shadow 0 2px 6px rgba(0, 0, 0, 0.08)
      legend
        font-size 1.05rem
        font-weight bold
        color var(--primary)
        margin-bottom .25rem
      label
        display flex
        justify-content space-between
        align-items center
        min-height 2.8rem
        cursor pointer
      select
        width 9.5rem
        padding .4rem
        border-radius .6rem
        background var(--btn-regular-bg)
        color var(--btn-content)
      input[type="checkbox"]
        width 1.2rem
        height 1.2rem
        accent-color var(--primary)
      p
        font-size .85rem
        opacity .8
        margin-top .5rem
      input[type="range"]
        -webkit-appearance none
        height 1.5rem
        background-image var(--color-selection-bar)
        transition background-image 0.15s ease-in-out

        /* Input Thumb */
        &::-webkit-slider-thumb
          -webkit-appearance none
          height 1rem
          width 0.5rem
          border-radius 0.125rem
          background rgba(255, 255, 255, 0.7)
          box-shadow none
          &:hover
            background rgba(255, 255, 255, 0.8)
          &:active
            background rgba(255, 255, 255, 0.6)

        &::-moz-range-thumb
          -webkit-appearance none
          height 1rem
          width 0.5rem
          border-radius 0.125rem
          border-width 0
          background rgba(255, 255, 255, 0.7)
          box-shadow none
          &:hover
            background rgba(255, 255, 255, 0.8)
          &:active
            background rgba(255, 255, 255, 0.6)

        &::-ms-thumb
          -webkit-appearance none
          height 1rem
          width 0.5rem
          border-radius 0.125rem
          background rgba(255, 255, 255, 0.7)
          box-shadow none
          &:hover
            background rgba(255, 255, 255, 0.8)
          &:active
            background rgba(255, 255, 255, 0.6)

</style>
