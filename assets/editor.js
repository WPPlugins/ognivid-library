/**
 * OGNIVID Library — Elementor editor.
 *
 * Adds an OGNIVID button to the "Drag widget here" area, opens a modal with
 * templates from the OGNIVID server and inserts the selected template.
 * Free templates can always be inserted; Pro templates need a license.
 */
( function ( $, _ ) {
	'use strict';

	var cfg = window.OgnividLibConfig || { i18n: {} };
	var t = cfg.i18n;
	var BTN_CLASS = 'ognivid-lib-add-btn';
	var ICON = '<img class="ognivid-lib-add-btn__logo" src="' + _.escape( cfg.logoUrl || '' ) + '" width="28" height="28" alt="" aria-hidden="true">';

	function esc( s ) {
		return _.escape( null == s ? '' : String( s ) );
	}

	function safeUrl( u ) {
		return /^https?:\/\//i.test( u || '' ) ? u : '';
	}

	var Library = {
		$el: null,
		templates: null,
		categories: {},
		licensed: !! cfg.licensed,
		serverError: false,
		filter: { cat: '', text: '' },
		at: -1,
		$inlineArea: null,
		current: null,

		/* ---------------- button inside the Elementor editor canvas ---------------- */

		booted: false,

		boot: function () {
			if ( this.booted || ! window.elementor || ! elementor.on ) {
				return;
			}
			this.booted = true;
			elementor.on( 'preview:loaded', this.attachToPreview.bind( this ) );
			// The preview may already be loaded before this script runs.
			if ( elementor.$previewContents && elementor.$previewContents.find( 'body' ).length ) {
				this.attachToPreview();
			}
		},

		attachToPreview: function () {
			var self = this;
			var $doc = elementor.$previewContents;
			if ( ! $doc || ! $doc.length ) {
				return;
			}

			var inject = function () {
				$doc.find( '.elementor-add-section-drag-title' ).each( function () {
					var $title = $( this );
					if ( $title.siblings( '.' + BTN_CLASS ).length ) {
						return;
					}
					$( '<div class="elementor-add-section-area-button ' + BTN_CLASS + '" role="button" tabindex="0"></div>' )
						.attr( 'title', t.addButton )
						.html( ICON )
						.insertBefore( $title );
				} );
			};
			inject();

			var body = $doc.find( 'body' )[ 0 ];
			if ( body && window.MutationObserver ) {
				new MutationObserver( _.debounce( inject, 50 ) ).observe( body, { childList: true, subtree: true } );
			}

			$doc.off( 'click.ognivid keydown.ognivid' )
				.on( 'click.ognivid', '.' + BTN_CLASS, function ( e ) {
					e.preventDefault();
					self.openFrom( $( this ) );
				} )
				.on( 'keydown.ognivid', '.' + BTN_CLASS, function ( e ) {
					if ( 13 === e.which || 32 === e.which ) {
						e.preventDefault();
						self.openFrom( $( this ) );
					}
				} );
		},

		/** Insert position: an "inline" add-section area sits between sections. */
		openFrom: function ( $btn ) {
			var $inline = $btn.closest( '.elementor-add-section-inline' );
			if ( $inline.length ) {
				this.at = $inline.prevAll( '.elementor-element' ).length;
				this.$inlineArea = $inline;
			} else {
				this.at = -1;
				this.$inlineArea = null;
			}
			this.open();
		},

		/* ---------------- modal ---------------- */

		open: function () {
			if ( ! this.$el ) {
				this.render();
			}
			this.$el.addClass( 'is-open' );
			$( 'body' ).addClass( 'ognivid-lib-open' );
			this.showList();
			if ( null === this.templates ) {
				this.load( false );
			}
		},

		close: function () {
			if ( ! this.$el ) {
				return;
			}
			this.$el.removeClass( 'is-open' );
			$( 'body' ).removeClass( 'ognivid-lib-open' );
		},

		render: function () {
			var self = this;
			var tpl = document.getElementById( 'tmpl-ognivid-lib-modal' );
			this.$el = $( tpl ? tpl.innerHTML : '' ).appendTo( 'body' );

			this.$el.find( '.ognivid-lib__back span' ).text( t.back );
			this.$el.find( '.ognivid-lib__search input' ).attr( 'placeholder', t.search );
			this.$el.find( '[data-action="sync"]' ).attr( 'title', t.sync );
			this.$el.find( '[data-action="insert-preview"]' ).text( t.insert );
			this.$el.find( '.ognivid-lib__open-preview' ).html( esc( t.livePreview ) + ' <i class="eicon-editor-external-link" aria-hidden="true"></i>' );
			this.$el.find( '.ognivid-lib__preview-note' ).text( t.previewNote );
			this.$el.find( '.elementor-loading-title' ).text( t.loading );

			this.$el
				.on( 'click', '[data-action="close"]', this.close.bind( this ) )
				.on( 'click', '[data-action="back"]', this.showList.bind( this ) )
				.on( 'click', '[data-action="sync"]', function () {
					self.load( true );
				} )
				.on( 'click', '[data-action="insert-preview"]', function () {
					if ( self.current ) {
						self.insert( self.current );
					}
				} )
				.on( 'click', '.ognivid-lib__tabs button', function () {
					self.filter.cat = $( this ).data( 'cat' ) || '';
					self.renderTabs();
					self.renderGrid();
				} )
				.on( 'input', '.ognivid-lib__search input', _.debounce( function () {
					self.filter.text = $( this ).val().toLowerCase();
					self.renderGrid();
				}, 150 ) )
				.on( 'click', '[data-preview]', function () {
					self.showPreview( self.find( $( this ).data( 'preview' ) ) );
				} )
				.on( 'click', '[data-insert]', function () {
					self.insert( self.find( $( this ).data( 'insert' ) ) );
				} );

			$( document ).on( 'keydown.ognividLib', function ( e ) {
				if ( 27 === e.which && self.$el.hasClass( 'is-open' ) ) {
					self.close();
				}
			} );
		},

		setView: function ( view ) {
			this.$el.attr( 'data-view', view );
		},

		loading: function ( on ) {
			this.$el.find( '.ognivid-lib__loading' ).prop( 'hidden', ! on );
		},

		canInsert: function ( tpl ) {
			return !! tpl && ( this.licensed || !! tpl.free );
		},

		notice: function ( locked ) {
			var $n = this.$el.find( '.ognivid-lib__notice' );
			if ( this.licensed ) {
				$n.prop( 'hidden', true ).empty();
				return;
			}
			$n.toggleClass( 'is-locked', !! locked ).prop( 'hidden', false ).html(
				'<span>' + esc( locked ? t.proLocked : t.needLicense ) + '</span> ' +
				'<a class="elementor-button e-primary" target="_blank" href="' + esc( cfg.licenseUrl ) + '">' + esc( t.activate ) + '</a>'
			);
		},

		/* ---------------- data ---------------- */

		load: function ( sync ) {
			var self = this;
			var $sync = this.$el.find( '[data-action="sync"] i' ).addClass( 'eicon-animation-spin' );
			this.loading( true );
			elementorCommon.ajax.addRequest( 'ognivid_lib_get_library', {
				data: { sync: !! sync, editor_post_id: elementor.config.document.id },
				success: function ( res ) {
					self.templates = ( res && res.templates ) || [];
					self.categories = ( res && res.categories ) || {};
					self.serverError = !! ( res && res.error );
					if ( res && 'licensed' in res ) {
						self.licensed = !! res.licensed;
					}
					if ( self.filter.cat && '__free' !== self.filter.cat && ! self.categories[ self.filter.cat ] ) {
						self.filter.cat = '';
					}
				},
				error: function () {
					self.templates = [];
					self.serverError = true;
				},
				complete: function () {
					$sync.removeClass( 'eicon-animation-spin' );
					self.loading( false );
					self.renderTabs();
					self.renderGrid();
					self.notice();
				}
			} );
		},

		find: function ( id ) {
			return _.find( this.templates || [], function ( tpl ) {
				return String( tpl.template_id ) === String( id );
			} );
		},

		filtered: function () {
			var f = this.filter;
			return _.filter( this.templates || [], function ( tpl ) {
				if ( '__free' === f.cat ) {
					if ( ! tpl.free ) {
						return false;
					}
				} else if ( f.cat && tpl.type !== f.cat && _.indexOf( tpl.tags || [], f.cat ) < 0 ) {
					return false;
				}
				return ! f.text || String( tpl.title ).toLowerCase().indexOf( f.text ) >= 0;
			} );
		},

		/* ---------------- list view ---------------- */

		showList: function () {
			this.current = null;
			this.setView( 'list' );
			this.notice();
		},

		renderTabs: function () {
			var self = this;
			var html = '<button type="button" data-cat="" class="' + ( '' === this.filter.cat ? 'is-active' : '' ) + '">' + esc( t.all ) + '</button>';
			if ( _.some( this.templates || [], function ( tpl ) { return tpl.free; } ) ) {
				html += '<button type="button" data-cat="__free" class="ognivid-lib__tab-free ' + ( '__free' === this.filter.cat ? 'is-active' : '' ) + '">' + esc( t.free ) + '</button>';
			}
			_.each( this.categories, function ( name, slug ) {
				html += '<button type="button" data-cat="' + esc( slug ) + '" class="' + ( slug === self.filter.cat ? 'is-active' : '' ) + '">' + esc( name ) + '</button>';
			} );
			this.$el.find( '.ognivid-lib__tabs' ).html( html );
		},

		renderGrid: function () {
			var $grid = this.$el.find( '.ognivid-lib__grid' );
			if ( this.serverError && ! ( this.templates || [] ).length ) {
				$grid.html( '<p class="ognivid-lib__empty">' + esc( t.serverError ) + '</p>' );
				this.$el.find( '.ognivid-lib__count' ).text( '' );
				return;
			}
			var items = this.filtered();
			this.$el.find( '.ognivid-lib__count' ).text( String( t.count || '%d' ).replace( '%d', items.length ) );
			if ( ! items.length ) {
				$grid.html( '<p class="ognivid-lib__empty">' + esc( this.filter.text ? t.noResults : t.empty ) + '</p>' );
				return;
			}
			var self = this;
			$grid.html( _.map( items, function ( tpl ) {
				var thumb = safeUrl( tpl.thumbnail );
				var id = esc( tpl.template_id );
				var badge = tpl.free ?
					'<span class="ognivid-lib__badge ognivid-lib__badge--free">' + esc( t.free ) + '</span>' :
					'<span class="ognivid-lib__badge ognivid-lib__badge--pro">' + esc( t.pro ) + '</span>';
				return '<div class="ognivid-lib__card">' +
					'<button type="button" class="ognivid-lib__thumb" data-preview="' + id + '">' + badge +
						( thumb ? '<img loading="lazy" alt="" src="' + esc( thumb ) + '">' : '<span class="ognivid-lib__thumb-ph">' + esc( tpl.title ) + '</span>' ) +
						'<span class="ognivid-lib__zoom"><i class="eicon-zoom-in-bold" aria-hidden="true"></i></span>' +
					'</button>' +
					'<div class="ognivid-lib__meta">' +
						'<span class="ognivid-lib__name">' + esc( tpl.title ) + '</span>' +
						'<button type="button" class="elementor-button e-primary ognivid-lib__insert" data-insert="' + id + '"' + ( self.canInsert( tpl ) ? '' : ' disabled' ) + '>' +
							'<i class="eicon-file-download" aria-hidden="true"></i> ' + esc( t.insert ) +
						'</button>' +
					'</div>' +
				'</div>';
			} ).join( '' ) );
		},

		/* ---------------- preview ---------------- */

		showPreview: function ( tpl ) {
			if ( ! tpl ) {
				return;
			}
			var url = safeUrl( tpl.url );
			var thumb = safeUrl( tpl.thumbnail );
			this.current = tpl;
			this.setView( 'preview' );
			this.$el.find( '[data-action="insert-preview"]' ).prop( 'disabled', ! this.canInsert( tpl ) );
			this.notice( ! this.canInsert( tpl ) );
			// The live preview is hosted on assets.ognivid.com, so it opens in a new tab instead of being embedded.
			this.$el.find( '.ognivid-lib__open-preview' ).attr( 'href', url || '#' ).prop( 'hidden', ! url );
			this.$el.find( '.ognivid-lib__preview-img' ).attr( { src: thumb, alt: tpl.title || '' } ).prop( 'hidden', ! thumb );
			this.$el.find( '.ognivid-lib__preview' ).scrollTop( 0 );
		},

		/* ---------------- insert ---------------- */

		insert: function ( tpl ) {
			if ( ! tpl ) {
				return;
			}
			if ( ! this.canInsert( tpl ) ) {
				this.notice( true );
				return;
			}
			var self = this;
			this.loading( true );
			elementorCommon.ajax.addRequest( 'ognivid_lib_get_template', {
				unique_id: 'ognivid_lib_' + tpl.template_id,
				data: {
					template_id: tpl.template_id,
					editor_post_id: elementor.config.document.id,
					edit_mode: true,
					display: true
				},
				success: function ( data ) {
					var options = {};
					if ( self.at >= 0 ) {
						options.at = self.at;
					}
					self.close();
					$e.run( 'document/elements/import', {
						model: new Backbone.Model( { title: tpl.title } ),
						data: data,
						options: options
					} );
					if ( self.$inlineArea ) {
						self.$inlineArea.find( '.elementor-add-section-close' ).trigger( 'click' );
					}
					self.at = -1;
					self.$inlineArea = null;
				},
				error: function ( err ) {
					self.error( err );
				},
				complete: function () {
					self.loading( false );
				}
			} );
		},

		error: function ( err ) {
			var msg = '';
			if ( _.isArray( err ) ) {
				msg = _.map( err, function ( e ) {
					return esc( e && e.message ? e.message : e );
				} ).join( '<br>' );
			} else if ( err && err.message ) {
				msg = esc( err.message );
			} else {
				msg = esc( err || 'Unknown error' );
			}
			elementorCommon.dialogsManager.createWidget( 'alert', {
				id: 'ognivid-lib-error',
				headerMessage: t.errorTitle,
				message: msg
			} ).show();
		}
	};

	Library.boot();
	$( window ).on( 'elementor:init', function () {
		Library.boot();
	} );

	window.OgnividLibrary = Library;
} )( jQuery, window._ );
