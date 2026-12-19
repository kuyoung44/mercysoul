package com.mercysoul.legacy44

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.content.Context
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView

class MainActivity : Activity() {
    private lateinit var webView: WebView
    private lateinit var addressBar: EditText
    private lateinit var progress: ProgressBar
    private lateinit var pageStatus: TextView

    private val startUrl = "https://mercysoul-git-develop-mercy-soul.vercel.app/workspace"
    private val homeUrl = startUrl

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.rgb(12, 12, 16))
        }
        val brand = TextView(this).apply {
            text = "LEGACY_44  •  MERCYSOUL DOMINION"
            setTextColor(Color.rgb(255, 215, 0))
            textSize = 14f
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(14), dp(10), dp(14), dp(8))
        }
        root.addView(brand, LinearLayout.LayoutParams(-1, dp(40)))

        val addressRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(8), dp(4), dp(8), dp(4))
        }
        addressBar = EditText(this).apply {
            setSingleLine(true)
            hint = "Search or enter an HTTPS address"
            textSize = 14f
            setTextColor(Color.WHITE)
            setHintTextColor(Color.LTGRAY)
            setLinkTextColor(Color.rgb(255, 215, 0))
            setPadding(dp(12), 0, dp(12), 0)
            setBackgroundColor(Color.rgb(38, 38, 46))
            imeOptions = EditorInfo.IME_ACTION_GO
            setSelectAllOnFocus(true)
            setOnEditorActionListener { _, actionId, _ ->
                if (actionId == EditorInfo.IME_ACTION_GO) {
                    navigate(addressBar.text.toString())
                    true
                } else false
            }
        }
        addressRow.addView(addressBar, LinearLayout.LayoutParams(0, dp(46), 1f))
        addressRow.addView(makeButton("GO") { navigate(addressBar.text.toString()) })
        root.addView(addressRow)

        val controls = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(dp(6), dp(2), dp(6), dp(2))
        }
        controls.addView(makeButton("←") { if (webView.canGoBack()) webView.goBack() })
        controls.addView(makeButton("→") { if (webView.canGoForward()) webView.goForward() })
        controls.addView(makeButton("↻") { webView.reload() })
        controls.addView(makeButton("HOME") { webView.loadUrl(homeUrl) })
        root.addView(controls, LinearLayout.LayoutParams(-1, dp(44)))

        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            progressTintList = android.content.res.ColorStateList.valueOf(Color.rgb(255, 215, 0))
        }
        root.addView(progress, LinearLayout.LayoutParams(-1, dp(3)))

        webView = WebView(this)
        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
            mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            safeBrowsingEnabled = true
            loadsImagesAutomatically = true
            builtInZoomControls = true
            displayZoomControls = false
        }
        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progress.progress = newProgress
                progress.visibility = if (newProgress >= 100) View.GONE else View.VISIBLE
                pageStatus.text = if (newProgress >= 100) "Protected browsing" else "Loading… $newProgress%"
            }
            override fun onReceivedTitle(view: WebView?, title: String?) {
                pageStatus.text = title?.take(70) ?: "Protected browsing"
            }
        }
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                // Keep every HTTPS page inside this app. Block insecure and external-app schemes.
                return if (uri.scheme.equals("https", true)) false else true
            }
            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                addressBar.setText(url ?: "")
                progress.visibility = View.VISIBLE
            }
            override fun onPageFinished(view: WebView?, url: String?) {
                addressBar.setText(url ?: "")
                progress.visibility = View.GONE
            }
            override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: android.net.http.SslError) {
                handler.cancel()
                pageStatus.text = "Connection blocked: certificate error"
            }
        }
        root.addView(webView, LinearLayout.LayoutParams(-1, 0, 1f))

        pageStatus = TextView(this).apply {
            text = "Protected browsing"
            setTextColor(Color.LTGRAY)
            textSize = 11f
            setPadding(dp(12), dp(5), dp(12), dp(5))
        }
        root.addView(pageStatus, LinearLayout.LayoutParams(-1, dp(28)))

        setContentView(root)
        if (savedInstanceState == null) webView.loadUrl(startUrl)
        else {
            webView.restoreState(savedInstanceState)
            addressBar.setText(webView.url ?: startUrl)
        }
    }

    private fun navigate(raw: String) {
        val value = raw.trim()
        if (value.isEmpty()) return
        val candidate = if (value.contains(" ") || !value.contains(".")) {
            "https://duckduckgo.com/?q=" + Uri.encode(value)
        } else if (value.startsWith("https://", true)) value
        else if (value.startsWith("http://", true)) {
            pageStatus.text = "Blocked: HTTPS is required"
            return
        } else "https://$value"
        val uri = Uri.parse(candidate)
        if (uri.scheme != "https" || uri.host.isNullOrBlank()) {
            pageStatus.text = "Blocked: enter a valid HTTPS address"
            return
        }
        val imm = getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        imm.hideSoftInputFromWindow(addressBar.windowToken, 0)
        webView.loadUrl(candidate)
    }

    private fun makeButton(label: String, action: () -> Unit): Button =
        Button(this).apply {
            text = label
            textSize = 11f
            isAllCaps = false
            setTextColor(Color.rgb(255, 215, 0))
            setBackgroundColor(Color.rgb(28, 28, 36))
            setPadding(dp(8), 0, dp(8), 0)
            setOnClickListener { action() }
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(44)).apply {
                marginStart = dp(3)
                marginEnd = dp(3)
            }
        }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    @Deprecated("Deprecated in Android")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) webView.goBack()
        else super.onBackPressed()
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.stopLoading()
            webView.destroy()
        }
        super.onDestroy()
    }
}
