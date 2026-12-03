=== OGNIVID Library ===
Contributors: diimasogan
Tags: elementor, templates, template library, landing page, biolink
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Ready-made Elementor templates. Browse, preview and insert OGNIVID templates right inside the Elementor editor.

== Description ==

https://www.youtube.com/watch?v=G0aDj_XxaSQ

OGNIVID Library adds an **OGNIVID** button to the Elementor editor. Click it to open a library of ready-made page templates, preview them, and insert one into your page with a single click.

**Free templates** are marked *Free* and can be inserted right away, without an account or license key. **Pro templates** are marked *Pro* and can be unlocked with an optional license key from [assets.ognivid.com](https://assets.ognivid.com/downloads/ognivid-library/).

= Features =

* OGNIVID button in the "Drag widget here" area of the Elementor editor
* Template categories: Affiliate Kit, Agency, Biolink, Coming Soon, Education, Portfolio, Service, UMKM (small business)
* Search, category filter and a "Free" filter
* Large preview image in the library, plus a link to open the live preview in a new tab
* Inserts templates at the position you clicked, between existing sections
* Templates use regular Elementor widgets, so you can edit everything afterwards
* Translation ready

= Requirements =

* [Elementor](https://wordpress.org/plugins/elementor/) (free) must be installed and active.
* Some templates may use widgets from Elementor Pro. Those widgets only appear if Elementor Pro is active on your site.

== External services ==

This plugin connects to the OGNIVID template server at **assets.ognivid.com**, operated by OGNIVID. The templates are not bundled with the plugin; they are loaded from this server when you use the library. No requests are made on the front end of your website and no data about your visitors is sent.

* **Template list** – when you open the OGNIVID Library in the Elementor editor (cached for 12 hours, or when you click "Reload library"), the plugin requests the list of templates from `https://assets.ognivid.com/wp-json/ognivid-library/v1/info`. Thumbnails are loaded from assets.ognivid.com. No personal data is sent besides the standard information included in any web request (such as your server's IP address).
* **Template preview** – when you click a template, a larger preview image is loaded from assets.ognivid.com. The live preview page on assets.ognivid.com is only opened, in a new browser tab, when you click "Open live preview". It is never embedded in your wp-admin.
* **Inserting a template** – when you click Insert, the plugin requests the template content from `https://assets.ognivid.com/wp-json/ognivid-library/v1/template/{id}`. For Pro templates, your license key and your website address (URL) are sent so the server can verify the license.
* **License key (optional)** – when you activate, check or deactivate a license key on the OGNIVID Library page in wp-admin, the license key, the product ID and your website address are sent to `https://assets.ognivid.com` (EDD Software Licensing API). The license is checked again at most every 6 hours while you are logged in to wp-admin.

Terms of Service: https://assets.ognivid.com/terms-of-service/
Privacy Policy: https://assets.ognivid.com/privacy-policy/

== Installation ==

1. Install and activate **Elementor**.
2. Install **OGNIVID Library** from Plugins → Add New, or upload the plugin ZIP, then activate it.
3. Edit any page with Elementor and click the green **OGNIVID** button in the "Drag widget here" area.
4. Pick a template marked *Free* and click **Insert**.
5. Optional: to unlock Pro templates, go to **OGNIVID Library** in wp-admin and activate your license key.

== Frequently Asked Questions ==

= Do I need a license key? =

No. Templates marked *Free* work without a license key. A license key is only needed for templates marked *Pro*.

= Where do I get a license key? =

Licenses are sold at [assets.ognivid.com](https://assets.ognivid.com/downloads/ognivid-library/). After payment, your key appears in My Account.

= Does it work with the free version of Elementor? =

Yes. Templates that use Elementor Pro widgets show those parts only when Elementor Pro is active.

= Will my page change if a template is updated later? =

No. A template is copied into your page when you insert it. Later changes on the server do not affect pages you already built.

= The library does not load. What can I do? =

Click "Reload library" in the library window. Your server must be able to make outgoing HTTPS requests to assets.ognivid.com. If the problem continues, contact support@ognivid.com.

= Is "Elementor" part of this plugin's name or brand? =

No. OGNIVID Library is an independent plugin made by OGNIVID for use with Elementor. It is not made or endorsed by Elementor Ltd.

== Screenshots ==

1. The OGNIVID button (right) in the "Drag widget here" area of the Elementor editor.
2. The template library, filtered to Free templates that can be inserted without a license.
3. Previewing a free template before inserting it.
4. The OGNIVID Library page in wp-admin, with the optional license key for Pro templates.

== Changelog ==

= 1.1.0 =
* New: Free templates that can be inserted without a license key, with Free/Pro badges and a "Free" filter.
* New: English interface, ready for translation on translate.wordpress.org.
* Changed: Template previews show a large image; the live preview opens on assets.ognivid.com in a new tab instead of inside the editor.
* Changed: Plugin updates are now delivered through WordPress.org.
* Changed: Admin notices only appear on the Plugins screen and can be dismissed. The license notice only appears when a saved license stops working.
* Changed: Removed the built-in updater.

= 1.0.3 =
* Previous release distributed from assets.ognivid.com.

== Upgrade Notice ==

= 1.1.0 =
Adds free templates and moves updates to WordPress.org. Your license key stays active.
