cask "oh-my-marktext" do
  version "0.20.0-omm.6"
  sha256 "8f18c4eb24ec8b3f11d37e3ec9a08b563df0f6584b410aee6f4fb52aa3e8396c"

  url "https://github.com/peterjthomson/marktext/releases/download/v#{version}/oh-my-marktext-mac-arm64-#{version}.dmg"
  name "Oh My Marktext"
  desc "Markdown editor with live preview and formatting-preserving saves"
  homepage "https://github.com/peterjthomson/marktext"

  depends_on arch: :arm64
  depends_on macos: :ventura

  app "Oh My Marktext.app"

  zap trash: [
    "~/Library/Application Support/Oh My Marktext",
    "~/Library/Preferences/com.peterjthomson.ohmy-marktext.plist",
    "~/Library/Saved Application State/com.peterjthomson.ohmy-marktext.savedState",
  ]
end
