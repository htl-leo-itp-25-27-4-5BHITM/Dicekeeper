<#macro registrationLayout bodyClass="" displayInfo=false displayMessage=true displayRequiredFields=false cardIntroKey="dicekeeperLoginCardIntro">
<#assign currentLanguageTag = "en">
<#assign textDirection = "ltr">
<#assign supportedLocales = []>
<#if locale??>
    <#if locale.currentLanguageTag?? && locale.currentLanguageTag?has_content>
        <#assign currentLanguageTag = locale.currentLanguageTag>
    </#if>
    <#if locale.rtl?? && locale.rtl>
        <#assign textDirection = "rtl">
    </#if>
    <#if locale.supported??>
        <#assign supportedLocales = locale.supported>
    </#if>
</#if>
<#assign realmName = "Dicekeeper">
<#if realm?? && realm.displayName?? && realm.displayName?has_content>
    <#assign realmName = realm.displayName>
</#if>
<#assign appReturnUrl = properties.dicekeeperAppUrl!'https://dicekeeper.net/'>
<#if client?? && client.baseUrl?? && client.baseUrl?has_content>
    <#assign appReturnUrl = client.baseUrl>
</#if>
<!DOCTYPE html>
<html lang="${currentLanguageTag}" dir="${textDirection}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <#if properties.meta?has_content>
        <#list properties.meta?split(' ') as meta>
            <#assign metaParts = meta?split('==')>
            <meta name="${metaParts[0]}" content="${metaParts[1]}">
        </#list>
    </#if>
    <title>${msg("loginTitle", realmName)}</title>
    <script>
        try {
            if (localStorage.getItem("dicekeeper-theme") === "accessible") {
                document.documentElement.classList.add("dk-theme-accessible");
            }
        } catch (e) {}
    </script>
    <link rel="icon" type="image/svg+xml" href="${url.resourcesPath}/img/favicon.svg">
    <link rel="shortcut icon" href="${url.resourcesPath}/img/favicon.svg">
    <#if properties.styles?has_content>
        <#list properties.styles?split(' ') as style>
            <link href="${url.resourcesPath}/${style}" rel="stylesheet">
        </#list>
    </#if>
</head>
<body class="dk-auth-page ${bodyClass}">
<header class="dk-auth-nav">
    <div class="dk-auth-nav-inner">
        <a class="dk-auth-nav-brand" href="${appReturnUrl}" aria-label="${msg('backToApplication')}">
            <img class="dk-auth-nav-crest" src="${url.resourcesPath}/img/dragon-crest-red.webp" alt="" aria-hidden="true">
            <span>Dicekeeper</span>
        </a>
        <div class="dk-auth-nav-actions">
            <#if realm.internationalizationEnabled && supportedLocales?size gt 1>
                <nav class="dk-auth-locale" aria-label="${msg('dicekeeperLanguageSelector')}">
                    <#list supportedLocales as supportedLocale>
                        <a href="${supportedLocale.url}" class="<#if supportedLocale.languageTag = currentLanguageTag>is-active</#if>"<#if supportedLocale.languageTag = currentLanguageTag> aria-current="true"</#if>>${supportedLocale.label}</a>
                    </#list>
                </nav>
            </#if>
            <button id="dkAuthThemeToggle" class="dk-auth-theme-toggle" type="button" aria-pressed="false">
                <span aria-hidden="true">◐</span>
                <span>${msg('dicekeeperThemeToggle')}</span>
            </button>
        </div>
    </div>
</header>
<div class="dk-auth-shell">
    <aside class="dk-auth-showcase" aria-labelledby="dk-auth-showcase-title">
        <div class="dk-auth-showcase-inner">
            <p class="dk-auth-eyebrow">${msg("dicekeeperLoginEyebrow")}</p>
            <div class="dk-auth-brand">
                <div class="dk-auth-badge" aria-hidden="true">
                    <img src="${url.resourcesPath}/img/dragon-crest-red.webp" alt="">
                </div>
                <div>
                    <div class="dk-auth-brand-name">Dicekeeper</div>
                    <div class="dk-auth-brand-tagline">${msg("dicekeeperLoginTagline")}</div>
                </div>
            </div>
            <h1 id="dk-auth-showcase-title" class="dk-auth-showcase-title">${msg("dicekeeperLoginShowcaseTitle")}</h1>
            <p class="dk-auth-showcase-body">${msg("dicekeeperLoginShowcaseBody")}</p>
            <div class="dk-auth-feature-list">
                <div class="dk-auth-feature">
                    <h2>${msg("dicekeeperLoginFeatureCampaigns")}</h2>
                    <p>${msg("dicekeeperLoginFeatureCampaignsBody")}</p>
                </div>
                <div class="dk-auth-feature">
                    <h2>${msg("dicekeeperLoginFeatureCharacters")}</h2>
                    <p>${msg("dicekeeperLoginFeatureCharactersBody")}</p>
                </div>
                <div class="dk-auth-feature">
                    <h2>${msg("dicekeeperLoginFeatureTable")}</h2>
                    <p>${msg("dicekeeperLoginFeatureTableBody")}</p>
                </div>
            </div>
            <div class="dk-auth-mascot-slot" aria-hidden="true">
                <img class="dk-auth-mascot" src="${url.resourcesPath}/img/dragon-default.webp" alt="">
            </div>
        </div>
    </aside>

    <main class="dk-auth-card-wrapper" aria-labelledby="dk-auth-page-title">
        <section class="dk-auth-card">
            <#if auth?has_content && auth.showUsername() && !auth.showResetCredentials()>
                <div class="dk-auth-user-chip">
                    <span>${auth.attemptedUsername}</span>
                    <a href="${url.loginRestartFlowUrl}" title="${msg("restartLoginTooltip")}">${msg("restartLoginTooltip")}</a>
                </div>
            </#if>

            <div class="dk-auth-card-header">
                <#if displayRequiredFields>
                    <div class="dk-auth-required">${msg("requiredFields")}</div>
                </#if>
                <div class="dk-auth-crest" aria-hidden="true">
                    <img src="${url.resourcesPath}/img/dragon-crest-red.webp" alt="">
                </div>
                <h2 id="dk-auth-page-title" class="dk-auth-page-title"><#nested "header"></h2>
                <p class="dk-auth-page-copy">${msg(cardIntroKey)}</p>
            </div>

            <#if displayMessage && message?has_content && (message.type != "warning" || !isAppInitiatedAction??)>
                <div class="dk-auth-alert dk-auth-alert-${message.type}" role="alert">
                    ${kcSanitize(message.summary)?no_esc}
                </div>
            </#if>

            <div class="dk-auth-card-body">
                <#nested "form">
            </div>

            <#if social?? && social.providers?? && social.providers?has_content>
                <div class="dk-auth-divider"></div>
                <section class="dk-auth-social-section">
                    <h3>${msg("dicekeeperLoginSocialTitle")}</h3>
                    <#nested "socialProviders">
                </section>
            </#if>

            <#if displayInfo>
                <div class="dk-auth-divider"></div>
                <div class="dk-auth-info">
                    <#nested "info">
                </div>
            </#if>
        </section>

        <div class="dk-auth-footer">
            <p class="dk-auth-footer-copy">${msg("dicekeeperLoginFooter")}</p>
            <a class="dk-auth-return-button" href="${appReturnUrl}">${msg("dicekeeperReturnToApplication")}</a>
        </div>
    </main>
</div>
<script>
    (function () {
        var button = document.getElementById("dkAuthThemeToggle");
        if (!button) return;

        function getTheme() {
            try { return localStorage.getItem("dicekeeper-theme") || "default"; }
            catch (e) { return "default"; }
        }

        function applyTheme(theme) {
            document.documentElement.classList.toggle("dk-theme-accessible", theme === "accessible");
            button.classList.toggle("active", theme === "accessible");
            button.setAttribute("aria-pressed", theme === "accessible" ? "true" : "false");
        }

        applyTheme(getTheme());
        button.addEventListener("click", function () {
            var next = getTheme() === "accessible" ? "default" : "accessible";
            try { localStorage.setItem("dicekeeper-theme", next); } catch (e) {}
            applyTheme(next);
        });
    })();
</script>
</body>
</html>
</#macro>
