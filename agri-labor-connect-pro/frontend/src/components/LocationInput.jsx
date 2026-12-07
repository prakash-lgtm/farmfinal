import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation } from 'lucide-react';

let mapsScriptPromise = null;

function loadGoogleMapsPlaces(apiKey) {
    if (!apiKey) return Promise.resolve(false);
    if (window.google?.maps?.places) return Promise.resolve(true);
    if (mapsScriptPromise) return mapsScriptPromise;

    mapsScriptPromise = new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
        script.async = true;
        script.onload = () => resolve(Boolean(window.google?.maps?.places));
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
    });
    return mapsScriptPromise;
}

const LocationInput = ({ value, onChange, placeholder, required = false, className = "form-input", iconSize = 16, style = {} }) => {
    const inputRef = useRef(null);
    const autocompleteRef = useRef(null);
    const [loadingLocation, setLoadingLocation] = useState(false);

    useEffect(() => {
        let active = true;
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

        loadGoogleMapsPlaces(apiKey).then((loaded) => {
            if (!active || !loaded || !window.google?.maps?.places || !inputRef.current) return;

            try {
                autocompleteRef.current = new window.google.maps.places.Autocomplete(inputRef.current, {
                    types: ['(regions)'],
                    componentRestrictions: { country: "in" }
                });

                autocompleteRef.current.addListener('place_changed', () => {
                    const place = autocompleteRef.current.getPlace();
                    if (place && place.formatted_address) {
                        onChange(place.formatted_address);
                    } else if (place && place.name) {
                        onChange(place.name);
                    }
                });
            } catch (err) {
                console.warn("Google Maps Places autocomplete unavailable:", err);
            }
        });

        return () => {
            active = false;
            if (window.google?.maps?.event && autocompleteRef.current) {
                window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
            }
        };
    }, [onChange]);

    const handleCurrentLocation = (e) => {
        e.preventDefault();
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;

                if (!window.google?.maps?.Geocoder) {
                    setLoadingLocation(false);
                    onChange(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
                    return;
                }

                const geocoder = new window.google.maps.Geocoder();
                geocoder.geocode({ location: { lat: latitude, lng: longitude } }, (results, status) => {
                    setLoadingLocation(false);
                    if (status === 'OK' && results[0]) {
                        let cityName = results[0].formatted_address;
                        for (let i = 0; i < results.length; i++) {
                            if (results[i].types.includes('locality') || results[i].types.includes('sublocality')) {
                                cityName = results[i].formatted_address;
                                break;
                            }
                        }
                        onChange(cityName);
                    } else {
                        onChange(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
                    }
                });
            },
            () => {
                setLoadingLocation(false);
                alert('Unable to retrieve your location');
            }
        );
    };

    return (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%', ...style }}>
            <MapPin size={iconSize} style={{ position: 'absolute', left: '10px', color: 'var(--text-muted)' }} />
            <input
                ref={inputRef}
                type="text"
                className={className}
                placeholder={placeholder || "Village, District"}
                value={value || ''}
                onChange={(e) => onChange(e.target.value)}
                required={required}
                style={{ paddingLeft: '2.4rem', paddingRight: '2.5rem', width: '100%' }}
            />
            <button
                type="button"
                onClick={handleCurrentLocation}
                disabled={loadingLocation}
                title="Use Current Location"
                style={{
                    position: 'absolute',
                    right: '5px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: loadingLocation ? 'var(--primary)' : 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '5px',
                }}
            >
                <Navigation size={iconSize} className={loadingLocation ? "anim-spin" : ""} style={{ animation: loadingLocation ? "spin 1s linear infinite" : "none" }} />
            </button>
        </div>
    );
};

export default LocationInput;
