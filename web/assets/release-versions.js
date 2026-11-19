const releaseSources = {
  windows: {
    repository: "superlight-browser",
    asset: "SuperlightBrowser-Setup.msi",
    tagPattern: /^v?(\d+(?:\.\d+){0,3})$/i,
  },
  android: {
    repository: "superlight-browser-release-android",
    asset: "SuperlightBrowser-android.apk",
    tagPattern: /^v?(?:android-)?(\d+(?:\.\d+){0,2})$/i,
  },
};

async function showLatestVersion(platform, source) {
  const labels = document.querySelectorAll(`[data-release-version="${platform}"]`);
  try {
    const response = await fetch(
      `https://api.github.com/repos/DYD-Tech/${source.repository}/releases/latest`,
    );
    if (!response.ok) return;

    const release = await response.json();
    const version = source.tagPattern.exec(release.tag_name?.trim())?.[1];
    if (!version || !release.assets?.some(asset => asset.name === source.asset)) return;

    labels.forEach(label => { label.textContent = ` · v${version}`; });
  } catch {
    // The download links still point to the latest installers when metadata is unavailable.
  }
}

for (const [platform, source] of Object.entries(releaseSources)) {
  showLatestVersion(platform, source);
}
