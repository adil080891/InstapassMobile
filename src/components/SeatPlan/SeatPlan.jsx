import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Alert } from 'react-native';
// import { WebView } from 'react-native-webview'; // Commented: Seatics WebView - using list view only
import SimpleSeatPlan from './SimpleSeatPlan';
// import API_BASE_URL from '../../config/api';
// import { SEATICS_CONSUMER_KEY, SEATICS_WEBCONFIG_ID } from '../../config/seaticsConfig';
// import moment from 'moment';

const SeatPlan = ({ ticketGroups, event, onTicketSelect }) => {
  // List view only for now - Seatics and WebView commented out
  if (ticketGroups && ticketGroups.length > 0) {
    return (
      <View style={styles.container}>
        <SimpleSeatPlan
          ticketGroups={ticketGroups}
          onTicketSelect={(ticket) => onTicketSelect && onTicketSelect([ticket])}
        />
      </View>
    );
  }
  return (
    <View style={styles.container}>
      <Text style={styles.errorText}>No tickets available</Text>
      <Text style={styles.errorSubtext}>Please select tickets from the list below</Text>
    </View>
  );

  /* ========== Seatics / WebView code below commented out - list view only for now ==========
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const webViewRef = useRef(null);
  const [seaticsToken, setSeaticsToken] = useState(null);

  useEffect(() => {
    fetchSeaticsToken();
  }, []);

  useEffect(() => {
    if (event && seaticsToken && webViewRef.current) {
      console.log('SeatPlan: Regenerating HTML for WebView');
      webViewRef.current.reload();
    }
  }, [event, seaticsToken]);

  const fetchSeaticsToken = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/seatics/script/`);
      const result = await response.json();
      setSeaticsToken(result?.token);
    } catch (error) {
      console.error('Error fetching Seatics token:', error);
      setError(true);
      setIsLoading(false);
    }
  };

  const transformTicketData = () => {
    const demoTicketData = [];
    
    ticketGroups?.forEach((item) => {
      demoTicketData.push({
        tgUserSec: item?.section || '',
        tgUserRow: item?.row || '',
        tgUserSeats: item?.seat_numbers || '',
        tgQty: item?.available_quantity || 0,
        tgPrice: item?.retail_price || 0,
        tgID: item?.id || null,
        tgNotes: item?.public_notes || '',
        tgMark: item?.featured ? 1 : 0,
        tgType: 1,
        tgDeliveryOptions: item?.eticket ? 'EM' : '',
        tgFaceValue: item?.face_value || null,
        tgClientData: item?.tevo_section_name || '',
        tgCType: item?.format,
        tgDisclaimers: [],
        tgServiceFee: item?.service_fee || 0,
        tgSplitRuleId: item?.splits || [],
      });
    });
    
    return demoTicketData;
  };

  const generateHTML = () => {
    if (!event || !seaticsToken) {
      console.log('SeatPlan: Missing event or token', { event: !!event, token: !!seaticsToken });
      return '';
    }

    const Consumer_Key = SEATICS_CONSUMER_KEY;
    const websiteConfigID = SEATICS_WEBCONFIG_ID;
    const eventData = event?.event?.[0] || event;
    const eventName = eventData?.name || '';
    const venueName = eventData?.venue?.name || '';
    const occursAt = eventData?.occurs_at || eventData?.occurs_at_local;
    
    if (!occursAt) {
      console.error('SeatPlan: Missing occurs_at date');
      return '<html><body><div class="loading">Missing event date</div></body></html>';
    }
    
    const date = moment.utc(occursAt);
    const formattedDate = date.format('YYYYMMDDHHmm');
    const ticketData = transformTicketData();

    console.log('SeatPlan: Generating HTML', {
      eventName,
      venueName,
      formattedDate,
      ticketCount: ticketData.length,
    });

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes">
          <style>
            * {
              -webkit-tap-highlight-color: transparent;
              -webkit-touch-callout: none;
            }
            body {
              margin: 0;
              padding: 0;
              overflow: hidden;
              background: #232323;
              touch-action: pan-x pan-y pinch-zoom;
            }
            #mapContainer {
              width: 100%;
              height: 100vh;
              touch-action: pan-x pan-y pinch-zoom;
            }
            #mapContainer * {
              touch-action: pan-x pan-y pinch-zoom;
            }
            .loading {
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              color: white;
            }
          </style>
          <script>
            // CRITICAL: Suppress cookie and storage errors BEFORE anything else
            (function() {
              // 1. Override document.cookie to prevent access denied errors
              try {
                const cookieDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie') || 
                                       Object.getOwnPropertyDescriptor(HTMLDocument.prototype, 'cookie');
                
                if (cookieDescriptor && cookieDescriptor.set) {
                  const originalSet = cookieDescriptor.set;
                  cookieDescriptor.set = function(value) {
                    try {
                      return originalSet.call(this, value);
                    } catch (e) {
                      // Silently suppress cookie errors
                      return false;
                    }
                  };
                  Object.defineProperty(document, 'cookie', cookieDescriptor);
                } else {
                  // Fallback: create dummy cookie property
                  Object.defineProperty(document, 'cookie', {
                    get: function() { return ''; },
                    set: function() { return false; },
                    configurable: true
                  });
                }
              } catch (e) {
                // If override fails, wrap it
                try {
                  Object.defineProperty(document, 'cookie', {
                    get: function() {
                      try {
                        return document.cookie || '';
                      } catch (e) {
                        return '';
                      }
                    },
                    set: function(value) {
                      try {
                        document.cookie = value;
                        return true;
                      } catch (e) {
                        return false;
                      }
                    },
                    configurable: true
                  });
                } catch (e2) {}
              }
              
              // 2. Override sessionStorage
              function createMockStorage() {
                const data = {};
                return {
                  getItem: function(key) { return data[key] || null; },
                  setItem: function(key, value) { data[key] = String(value); return true; },
                  removeItem: function(key) { delete data[key]; return true; },
                  clear: function() { Object.keys(data).forEach(k => delete data[k]); return true; },
                  key: function(index) { return Object.keys(data)[index] || null; },
                  get length() { return Object.keys(data).length; }
                };
              }
              
              try {
                Object.defineProperty(window, 'sessionStorage', {
                  get: function() { return createMockStorage(); },
                  configurable: true,
                  enumerable: true
                });
              } catch (e) {}
              
              try {
                Object.defineProperty(window, 'localStorage', {
                  get: function() { return createMockStorage(); },
                  configurable: true,
                  enumerable: true
                });
              } catch (e) {}
              
              // 3. Global error handler to catch and suppress cookie errors
              const originalError = window.onerror;
              window.onerror = function(msg, url, line, col, error) {
                if (msg && typeof msg === 'string' && 
                    (msg.includes('cookie') || msg.includes('sessionStorage') || msg.includes('localStorage'))) {
                  // Suppress storage-related errors
                  return true;
                }
                if (originalError) {
                  return originalError.apply(this, arguments);
                }
                return false;
              };
              
              // 4. Catch unhandled promise rejections
              window.addEventListener('unhandledrejection', function(event) {
                if (event.reason && typeof event.reason === 'string' && 
                    (event.reason.includes('cookie') || event.reason.includes('sessionStorage'))) {
                  event.preventDefault();
                  return true;
                }
              });
              
              console.log('✅ Cookie and storage error suppression installed');
            })();
          </script>
        </head>
        <body>
          <div id="mapContainer"></div>
          <script>
            // Global state
            window.seaticsReady = false;
            window.lastSelectionTime = 0;
            
            // Define callback BEFORE loading scripts
            window.initSeatics = async function(data) {
              window.initSeaticsCalled = true;
              console.log('✅ JSONP callback received:', data);
              
              if (data[0] === null || !data || data.length < 2) {
                console.error('❌ Invalid data:', data);
                document.body.innerHTML = '<div class="loading">No seat map data found</div>';
                if (window.ReactNativeWebView) {
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'SEATICS_ERROR',
                    message: 'No seat map data found'
                  }));
                }
                return;
              }
              
              const eventData = data[0];
              const mapData = data[1];
              
              console.log('Creating Seatics map');
              
              if (!window.$ || !window.jQuery) {
                console.error('❌ jQuery not available!');
                return;
              }
              
              if (!window.Seatics || !window.Seatics.MapComponent) {
                console.error('❌ Seatics framework not available!');
                return;
              }
              
              try {
                const container = window.$('#mapContainer');
                if (!container || container.length === 0) {
                  throw new Error('Map container not found');
                }
                
                await window.Seatics.MapComponent.create({
                  container: container,
                  mapWidth: window.innerWidth,
                  mapHeight: window.innerHeight,
                  mapData: mapData,
                  imgSrc: eventData.mapImage,
                  mapName: eventData.mapName,
                  vfsUrl: "https://vfs.Seatics.com",
                  tickets: [],
                  presentationInterface: {
                    updateTicketsList: function(Data) {
                      console.log('🎫 updateTicketsList called:', Data);
                      
                      // Throttle to prevent duplicate calls
                      const now = Date.now();
                      if (now - window.lastSelectionTime < 300) {
                        console.log('⏭️ Throttling updateTicketsList');
                        return;
                      }
                      window.lastSelectionTime = now;
                      
                      if (window.ReactNativeWebView && Data && Data.length > 0) {
                        const ticketsData = Data[0]?.tickets || [];
                        if (ticketsData.length > 0) {
                          console.log('📤 Sending TICKET_SELECTED:', ticketsData);
                          window.ReactNativeWebView.postMessage(JSON.stringify({
                            type: 'TICKET_SELECTED',
                            data: ticketsData,
                            selectedTicket: ticketsData[0]
                          }));
                        }
                      }
                    }
                  },
                  enableSectionInfoPopups: true,
                  onSectionClick: false,
                  ticketList: false,
                });

                console.log('✅ Seatics map created');
                window.seaticsReady = true;
                
                // IMPROVED TOUCH/CLICK DETECTION
                setTimeout(function() {
                  console.log('🔧 Setting up touch detection...');
                  
                  const mapContainer = document.getElementById('mapContainer');
                  if (!mapContainer) return;
                  
                  const ticketDataArray = ${JSON.stringify(ticketData)};
                  
                  // Track touch state
                  let touchStartTime = 0;
                  let touchStartPos = { x: 0, y: 0 };
                  let isTouchMove = false;
                  
                  // TOUCH EVENTS (Primary for mobile)
                  mapContainer.addEventListener('touchstart', function(e) {
                    touchStartTime = Date.now();
                    if (e.touches && e.touches[0]) {
                      touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
                    }
                    isTouchMove = false;
                    console.log('👆 Touch start');
                  }, { passive: true });
                  
                  mapContainer.addEventListener('touchmove', function(e) {
                    // If touch moved significantly, it's a pan/zoom gesture
                    if (e.touches && e.touches[0]) {
                      const dx = Math.abs(e.touches[0].clientX - touchStartPos.x);
                      const dy = Math.abs(e.touches[0].clientY - touchStartPos.y);
                      if (dx > 10 || dy > 10) {
                        isTouchMove = true;
                      }
                    }
                  }, { passive: true });
                  
                  mapContainer.addEventListener('touchend', function(e) {
                    const touchDuration = Date.now() - touchStartTime;
                    
                    // Only process as tap if:
                    // 1. Touch was quick (< 500ms)
                    // 2. Didn't move significantly
                    if (touchDuration < 500 && !isTouchMove) {
                      console.log('✅ Valid tap detected');
                      handleSeatSelection();
                    } else {
                      console.log('⏭️ Skipping - was a pan/zoom gesture');
                    }
                  }, { passive: true });
                  
                  // CLICK EVENTS (Fallback for desktop testing)
                  mapContainer.addEventListener('click', function(e) {
                    console.log('🖱️ Click detected');
                    // Small delay to allow touch events to process first
                    setTimeout(handleSeatSelection, 100);
                  }, false);
                  
                  // Unified selection handler
                  function handleSeatSelection() {
                    // Throttle rapid selections
                    const now = Date.now();
                    if (now - window.lastSelectionTime < 300) {
                      console.log('⏭️ Throttling selection');
                      return;
                    }
                    window.lastSelectionTime = now;
                    
                    // Wait for Seatics to process the selection
                    setTimeout(function() {
                      try {
                        let selectedTickets = [];
                        
                        // Method 1: Try Seatics API methods
                        if (window.Seatics && window.Seatics.MapComponent) {
                          if (window.Seatics.MapComponent.getSelectedTickets) {
                            selectedTickets = window.Seatics.MapComponent.getSelectedTickets() || [];
                            console.log('📊 getSelectedTickets:', selectedTickets);
                          }
                          
                          if (selectedTickets.length === 0 && window.Seatics.MapComponent.getSelection) {
                            const selection = window.Seatics.MapComponent.getSelection();
                            if (selection && selection.tickets) {
                              selectedTickets = selection.tickets;
                              console.log('📊 getSelection:', selectedTickets);
                            }
                          }
                        }
                        
                        // Method 2: Visual detection of selected (yellow) elements
                        if (selectedTickets.length === 0) {
                          const allElements = mapContainer.querySelectorAll('svg *');
                          const yellowElements = [];
                          
                          allElements.forEach(function(el) {
                            try {
                              const style = window.getComputedStyle(el);
                              const fill = style.fill;
                              const stroke = style.stroke;
                              
                              if (fill === 'rgb(255, 255, 0)' || fill === '#ffff00' ||
                                  fill === 'yellow' ||
                                  stroke === 'rgb(255, 255, 0)' || stroke === '#ffff00' ||
                                  stroke === 'yellow') {
                                yellowElements.push(el);
                              }
                            } catch (e) {}
                          });
                          
                          if (yellowElements.length > 0) {
                            console.log('🎨 Found', yellowElements.length, 'yellow elements');
                            // Use first ticket from array as fallback
                            if (ticketDataArray.length > 0) {
                              selectedTickets = [ticketDataArray[0]];
                            }
                          }
                        }
                        
                        // Send selection to React Native
                        if (selectedTickets.length > 0 && window.ReactNativeWebView) {
                          console.log('📤 Sending selection:', selectedTickets);
                          window.ReactNativeWebView.postMessage(JSON.stringify({
                            type: 'TICKET_SELECTED',
                            data: selectedTickets,
                            selectedTicket: selectedTickets[0]
                          }));
                        } else {
                          console.log('⚠️ No tickets selected');
                        }
                      } catch (e) {
                        console.error('❌ Error in handleSeatSelection:', e);
                      }
                    }, 250); // Increased delay for Seatics processing
                  }
                  
                  console.log('✅ Touch detection installed');
                }, 1000);
                
                // Add ticket data
                setTimeout(function() {
                  if (window.Seatics?.MapComponent?.addTicketData) {
                    try {
                      console.log('Adding ticket data');
                      window.Seatics.MapComponent.addTicketData(${JSON.stringify(ticketData)});
                      console.log('✅ Ticket data added');
                    } catch (e) {
                      console.error('❌ Error adding ticket data:', e);
                    }
                  }
                  
                  if (window.ReactNativeWebView) {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                      type: 'SEATICS_LOADED',
                      message: 'Seat map loaded'
                    }));
                  }
                }, 3000);
                
              } catch (error) {
                console.error('❌ Error creating map:', error);
                document.body.innerHTML = '<div class="loading">Error: ' + error.message + '</div>';
                if (window.ReactNativeWebView) {
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'SEATICS_ERROR',
                    message: error.message
                  }));
                }
              }
            };

            // Load scripts sequentially
            function loadScript(src) {
              return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = src;
                script.async = true;
                script.onload = () => resolve();
                script.onerror = () => reject(new Error(\`Failed to load \${src}\`));
                document.body.appendChild(script);
              });
            }

            (async function() {
              try {
                // Load jQuery
                if (!window.$ || !window.jQuery) {
                  await loadScript('https://code.jquery.com/jquery-3.6.0.min.js');
                  let jqAttempts = 0;
                  while ((!window.$ || !window.jQuery) && jqAttempts < 50) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                    jqAttempts++;
                  }
                  if (!window.$ || !window.jQuery) {
                    throw new Error('jQuery failed to load');
                  }
                  console.log('✅ jQuery loaded');
                }
                
                // Load Seatics
                if (!window.Seatics) {
                  await loadScript('https://mapwidget3.seatics.com/Api/framework');
                  let seaticsAttempts = 0;
                  while (!window.Seatics && seaticsAttempts < 50) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                    seaticsAttempts++;
                  }
                  if (!window.Seatics) {
                    throw new Error('Seatics framework failed to load');
                  }
                  console.log('✅ Seatics framework ready');
                }

                // Configure Seatics for MOBILE
                window.Seatics.config.largeScreenFormat = false;
                window.Seatics.config.hoverEnabled = false;
                window.Seatics.config.onSectionClick = false;
                window.Seatics.config.selectionScheme = 1;
                window.Seatics.config.enableSeatSelection = true;
                window.Seatics.config.smallScreenMapLayout = window.Seatics.SmallScreenMapOptions.FullScreen;
                window.Seatics.config.showZoomControls = true;
                window.Seatics.config.ticketList = false;
                window.Seatics.config.levelColors = [
                  "#d86f6f", "#e2a6a6", "#f4ad58", "#ffd797",
                  "#bc91c1", "#e5cae2", "#66b6dd", "#a3ddf8",
                  "#abcb59", "#d2e08b", "#bfa082", "#d9d7ba",
                  "#589caf", "#bcd3e7", "#fff871", "#fff7a9",
                  "#9bc9a2", "#c7ddc8"
                ];
                window.Seatics.config.zoneColors = window.Seatics.config.levelColors;
                window.Seatics.config.useSuperLevels = true;
                window.Seatics.config.sectionNoTicketsColor = "#e2e2e2";
                window.Seatics.config.selectionColor = "#ffff00";
                window.Seatics.config.skipPrecheckoutMobile = false;
                window.Seatics.config.skipPrecheckoutDesktop = false;
                window.Seatics.config.showCents = false;

                // Load JSONP
                if (!window.initSeatics) {
                  throw new Error('initSeatics callback not defined');
                }
                
                const jsonpTimeoutId = setTimeout(function() {
                  if (!window.initSeaticsCalled) {
                    console.error('❌ JSONP timeout');
                    document.body.innerHTML = '<div class="loading">Timeout loading seat map</div>';
                    if (window.ReactNativeWebView) {
                      window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'SEATICS_ERROR',
                        message: 'JSONP timeout'
                      }));
                    }
                  }
                }, 15000);
                
                const script = document.createElement('script');
                script.src = \`https://www.tn-apis.com/maps/v3/EventAndVenueInfo?callback=initSeatics&websiteConfigId=${websiteConfigID}&consumerKey=${Consumer_Key}&access_token=${seaticsToken}&eventName=${encodeURIComponent(eventName)}&venue=${encodeURIComponent(venueName)}&dateTime=${formattedDate}\`;
                script.onerror = function(e) {
                  console.error('❌ JSONP script error:', e);
                  clearTimeout(jsonpTimeoutId);
                };
                document.body.appendChild(script);
              } catch (error) {
                console.error('Initialization error:', error);
                document.body.innerHTML = '<div class="loading">Error: ' + error.message + '</div>';
                if (window.ReactNativeWebView) {
                  window.ReactNativeWebView.postMessage(JSON.stringify({
                    type: 'SEATICS_ERROR',
                    message: error.message
                  }));
                }
              }
            })();
          </script>
        </body>
      </html>
    `;
  };

  const handleMessage = (event) => {
    try {
      console.log('📨 WebView message:', event.nativeEvent.data);
      
      const data = JSON.parse(event.nativeEvent.data);
      
      if (data.type === 'TICKET_SELECTED') {
        console.log('🎫 TICKET_SELECTED received');
        
        if (onTicketSelect) {
          if (data.data && Array.isArray(data.data) && data.data.length > 0) {
            console.log('🎫 Calling onTicketSelect with:', data.data);
            onTicketSelect(data.data);
          } else if (data.selectedTicket) {
            console.log('🎫 Calling onTicketSelect with single ticket');
            onTicketSelect([data.selectedTicket]);
          }
        } else {
          console.error('❌ onTicketSelect not defined!');
        }
      } else if (data.type === 'SEATICS_LOADED') {
        console.log('✅ Seat map loaded');
        setIsLoading(false);
      } else if (data.type === 'SEATICS_ERROR') {
        console.error('❌ Seatics error:', data.message);
        setError(true);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('❌ Error parsing message:', error);
    }
  };

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Unable to load seat map</Text>
        <Text style={styles.errorSubtext}>Please select tickets from the list below</Text>
      </View>
    );
  }

  if (!seaticsToken || !event) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#df3331" />
        <Text style={styles.loadingText}>
          {!seaticsToken ? 'Loading Seatics token...' : 'Loading event data...'}
        </Text>
      </View>
    );
  }

  const eventData = event?.event?.[0] || event;
  if (!eventData?.name || !eventData?.venue?.name || !(eventData?.occurs_at_local || eventData?.occurs_at)) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Missing event information for seat map</Text>
        <Text style={styles.errorSubtext}>Event name, venue, or date is missing</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#df3331" />
          <Text style={styles.loadingText}>Loading seat map...</Text>
        </View>
      )}
      <WebView
        ref={webViewRef}
        source={{ html: generateHTML() }}
        style={styles.webview}
        onMessage={handleMessage}
        onLoadEnd={() => {
          console.log('WebView loaded');
        }}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          console.error('WebView error:', nativeEvent);
          setError(true);
          setIsLoading(false);
        }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        thirdPartyCookiesEnabled={true}
        sharedCookiesEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        originWhitelist={['*']}
        mixedContentMode="always"
        onShouldStartLoadWithRequest={() => true}
        cacheEnabled={true}
        incognito={false}
      />
    </View>
  );
  ========== End of Seatics / WebView commented block ========== */

};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#232323',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 10,
    fontSize: 16,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 50,
  },
  errorSubtext: {
    color: '#8E8E93',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
});

export default SeatPlan;
