import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

const CODE_SNIPPETS: Record<string, string> = {
  remote_config: `<span class="kw">new</span> <span class="fn">ModuleFederationPlugin</span>({
  <span class="key">name</span>: <span class="str">'shell_remote'</span>,
  <span class="key">filename</span>: <span class="str">'remoteEntry.js'</span>,
  <span class="key">exposes</span>: {
    <span class="str">'./Button'</span>: <span class="str">'./src/Button'</span>,
    <span class="str">'./useAuth'</span>: <span class="str">'./src/hooks/useAuth'</span>,
  },
  <span class="key">shared</span>: {
    <span class="key">react</span>: { <span class="key">singleton</span>: <span class="num">true</span>, <span class="key">eager</span>: <span class="num">false</span> },
    <span class="str">'react-dom'</span>: { <span class="key">singleton</span>: <span class="num">true</span> },
  },
})`,

  host_config: `<span class="kw">new</span> <span class="fn">ModuleFederationPlugin</span>({
  <span class="key">name</span>: <span class="str">'host'</span>,
  <span class="key">remotes</span>: {
    <span class="cmt">// local alias: 'remote_name@url/entry'</span>
    <span class="key">shell_remote</span>: <span class="str">'shell_remote@https://cdn.ex/remoteEntry.js'</span>,
    <span class="key">dashboard</span>:    <span class="str">'dashboard@https://dash.ex/remoteEntry.js'</span>,
  },
  <span class="key">shared</span>: {
    <span class="key">react</span>: { <span class="key">singleton</span>: <span class="num">true</span>, <span class="key">requiredVersion</span>: <span class="str">'^18'</span> },
  },
})`,

  consumption: `<span class="cmt">// static (compile-time alias)</span>
<span class="kw">const</span> Button = <span class="fn">React.lazy</span>(() =&gt;
  <span class="fn">import</span>(<span class="str">'shell_remote/Button'</span>)
);

<span class="cmt">// dynamic (runtime URL)</span>
<span class="kw">const</span> loadRemote = <span class="kw">async</span> (url, scope, module) =&gt; {
  <span class="kw">await</span> <span class="fn">__webpack_init_sharing__</span>(<span class="str">'default'</span>);
  <span class="kw">const</span> container = window[scope];
  <span class="kw">await</span> container.<span class="fn">init</span>(__webpack_share_scopes__.default);
  <span class="kw">const</span> factory = <span class="kw">await</span> container.<span class="fn">get</span>(module);
  <span class="kw">return</span> <span class="fn">factory</span>();
};`,

  bootstrap: `<span class="cmt">// src/index.js (entry point)</span>
<span class="fn">import</span>(<span class="str">'./bootstrap'</span>); <span class="cmt">// NOT a direct import!</span>

<span class="cmt">// src/bootstrap.js</span>
<span class="kw">import</span> React <span class="kw">from</span> <span class="str">'react'</span>;
<span class="kw">import</span> ReactDOM <span class="kw">from</span> <span class="str">'react-dom/client'</span>;
<span class="kw">import</span> App <span class="kw">from</span> <span class="str">'./App'</span>;
ReactDOM.<span class="fn">createRoot</span>(document.<span class="fn">getElementById</span>(<span class="str">'root'</span>))
        .<span class="fn">render</span>(&lt;<span class="tag">App</span> /&gt;);`,

  vite: `<span class="cmt">// vite.config.ts — vite-plugin-federation</span>
<span class="fn">federation</span>({
  <span class="key">name</span>: <span class="str">'remote'</span>,
  <span class="key">filename</span>: <span class="str">'remoteEntry.js'</span>,
  <span class="key">exposes</span>: { <span class="str">'./Comp'</span>: <span class="str">'./src/Comp'</span> },
  <span class="key">shared</span>: [<span class="str">'react'</span>, <span class="str">'react-dom'</span>],
})

<span class="cmt">// next.config.js — @module-federation/nextjs-mf</span>
<span class="kw">const</span> { <span class="fn">NextFederationPlugin</span> } = <span class="fn">require</span>(
  <span class="str">'@module-federation/nextjs-mf'</span>
);
<span class="cmt">// usage is similar to webpack</span>`,

  mf2: `<span class="cmt">// MF 2.0 runtime API</span>
<span class="kw">import</span> { <span class="fn">loadRemote</span> } <span class="kw">from</span> <span class="str">'@module-federation/enhanced/runtime'</span>;

<span class="kw">const</span> mod = <span class="kw">await</span> <span class="fn">loadRemote</span>(<span class="str">'dashboard/Chart'</span>);`,

  types: `<span class="cmt">// remote webpack.config</span>
<span class="kw">new</span> <span class="fn">ModuleFederationPlugin</span>({
  <span class="key">dts</span>: { <span class="key">generateTypes</span>: {} }, <span class="cmt">// MF 2.0</span>
})

<span class="cmt">// host webpack.config</span>
<span class="kw">new</span> <span class="fn">ModuleFederationPlugin</span>({
  <span class="key">dts</span>: {
    <span class="key">consumeTypes</span>: { <span class="key">remoteTypesFolder</span>: <span class="str">'./@mf-types'</span> }
  },
})`,
};

@Component({
  selector: 'app-root',
  imports: [TranslateModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  languages = [
    { code: 'en', flag: '🇬🇧' },
    { code: 'ru', flag: '🇷🇺' },
    { code: 'uk', flag: '🇺🇦' },
    { code: 'es', flag: '🇪🇸' },
  ];

  currentLang = 'en';
  s: Record<string, SafeHtml> = {};

  constructor(
    private translate: TranslateService,
    private sanitizer: DomSanitizer,
  ) {
    for (const [key, html] of Object.entries(CODE_SNIPPETS)) {
      this.s[key] = sanitizer.bypassSecurityTrustHtml(html);
    }
  }

  ngOnInit() {
    const saved = localStorage.getItem('lang');
    const browser = this.translate.getBrowserLang() ?? 'en';
    const lang = saved ?? (browser.match(/^(en|ru|uk|es)$/) ? browser : 'en');
    this.setLang(lang);
  }

  setLang(lang: string) {
    this.currentLang = lang;
    this.translate.use(lang);
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
  }
}