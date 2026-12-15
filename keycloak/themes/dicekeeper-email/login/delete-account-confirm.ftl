<#import "template.ftl" as layout>
<@layout.registrationLayout displayMessage=true; section>
    <#if section = "header">
        ${msg("deleteAccountConfirm")}
    <#elseif section = "form">
        <form id="kc-delete-account-form" class="dk-auth-form" action="${url.loginAction}" method="post">
            <div class="dk-auth-alert dk-auth-alert-warning" role="alert">
                ${msg("irreversibleAction")}
            </div>

            <div class="dk-auth-copy">
                <p>${msg("deletingImplies")}</p>
                <ul class="dk-auth-list">
                    <li>${msg("loggingOutImmediately")}</li>
                    <li>${msg("errasingData")}</li>
                </ul>
                <p>${msg("finalDeletionConfirmation")}</p>
            </div>

            <div class="dk-auth-actions">
                <button id="kc-delete-account-confirm" class="dk-auth-button dk-auth-button-primary dk-auth-button-block" type="submit">
                    ${msg("doConfirmDelete")}
                </button>
                <#if triggered_from_aia?? && triggered_from_aia>
                    <button id="kc-delete-account-cancel" class="dk-auth-button dk-auth-button-secondary dk-auth-button-block" type="submit" name="cancel-aia" value="true" formnovalidate>
                        ${msg("doCancel")}
                    </button>
                </#if>
            </div>
        </form>
    </#if>
</@layout.registrationLayout>
