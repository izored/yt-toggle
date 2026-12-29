# Safari

Safari on macOS can load the same `extension` folder, with no conversion. **This has not been tested yet**, so reports are welcome.

## Try it

Needs Safari 18.4 or later.

1. In **Safari › Settings › Advanced**, turn on **Show features for web developers**.
2. In **Safari › Settings › Developer**, click **Add Temporary Extension…** and choose the `extension` folder (`yt-toggle` if you downloaded the release zip). Approve the unsigned extension prompt.
3. Allow it on `www.youtube.com` when Safari asks, then reload YouTube.

**The catch:** Safari removes temporary extensions after 24 hours or when you quit it.

## Make it permanent

Safari only keeps extensions that come inside a Mac app. With Xcode installed, Apple's tool wraps this folder in one:

```sh
xcrun safari-web-extension-packager extension
```

Keeping that app installed for good means signing it with an Apple developer account. That is why this project does not ship one.

Source: [Running your Safari web extension](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension), Apple.
