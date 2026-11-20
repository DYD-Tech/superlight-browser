const windowsSource = {
  latestUrl: "https://api.github.com/repos/DYD-Tech/superlight-browser/releases/latest",
  asset: "SuperlightBrowser-Setup.msi",
  tagPattern: /^v?(\d+(?:\.\d+){0,3})$/i,
};

const androidGithub = {
  latestUrl: "https://api.github.com/repos/DYD-Tech/superlight-browser-release-android/releases/latest",
  asset: "SuperlightBrowser-android.apk",
  tagPattern: /^v?(?:android-)?(\d+(?:\.\d+){0,2})$/i,
};

const androidGitee = {
  latestUrl: "https://gitee.com/api/v5/repos/dyd-tech/superlight-browser-release-android/releases/latest",
  asset: "SuperlightBrowser-android.apk",
  tagPattern: /^v?(?:android-)?(\d+(?:\.\d+){0,2})$/i,
  rewriteDownloads: true,
};

function isChinesePage() {
  return document.documentElement.lang.toLowerCase().startsWith("zh");
}

function releaseFiles(release) {
  return [...(release.assets || []), ...(release.attach_files || [])];
}

function giteeApkUrl(tagName) {
  return `https://gitee.com/dyd-tech/superlight-browser-release-android/releases/download/${tagName}/SuperlightBrowser-android.apk`;
}

async function showLatestVersion(platform, source) {
  const labels = document.querySelectorAll(`[data-release-version="${platform}"]`);
  try {
    const response = await fetch(source.latestUrl);
    if (!response.ok) return;

    const release = await response.json();
    const version = source.tagPattern.exec(release.tag_name?.trim())?.[1];
    const files = releaseFiles(release);
    if (!version || !files.some(file => file.name === source.asset)) return;

    labels.forEach(label => { label.textContent = ` · v${version}`; });

    if (source.rewriteDownloads) {
      const asset = files.find(file => file.name === source.asset);
      const url = asset?.browser_download_url?.startsWith("https://")
        ? asset.browser_download_url
        : giteeApkUrl(release.tag_name.trim());
      document.querySelectorAll("[data-android-download]").forEach(link => {
        link.href = url;
      });
    }
  } catch {
    // The download links still point to the latest installers when metadata is unavailable.
  }
}

showLatestVersion("windows", windowsSource);
showLatestVersion("android", isChinesePage() ? androidGitee : androidGithub);
