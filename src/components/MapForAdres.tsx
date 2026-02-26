"use client";
import { useState, useCallback } from "react";
import { YMaps, Map, Placemark } from "@pbe/react-yandex-maps";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MapPin, Search } from "lucide-react";

interface YandexGeoObject {
  getAddressLine: () => string;
  geometry: {
    getCoordinates: () => [number, number];
  };
}

interface YandexResponse {
  geoObjects: {
    getLength: () => number;
    get: (index: number) => YandexGeoObject;
  };
}

interface MapWithAddressProps {
  address: string;
  latitude: number;
  longitude: number;
  onAddressChange: (address: string) => void;
  onCoordinatesChange: (lat: number, lng: number) => void;
}

export function MapWithAddress({
  address,
  latitude,
  longitude,
  onAddressChange,
  onCoordinatesChange,
}: MapWithAddressProps) {
  const [searchValue, setSearchValue] = useState(address);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleAddressInput = useCallback(async (value: string) => {
    setSearchValue(value);
    
    if (value.length < 3) {
      setSuggestions([]);
      return;
    }
    
    try {
      const ymaps = await window.ymaps;
      const response = await ymaps.suggest(value);
      setSuggestions(response.map((item: any) => item.value));
    } catch (error) {
      console.error("Ошибка получения подсказок:", error);
    }
  }, []);

  const handleMapClick = useCallback(async (e: any) => {
    const coords = e.get("coords");
    const [lat, lng] = coords;
    
    onCoordinatesChange(lat, lng);
    
    try {
      const ymaps = await window.ymaps;
      const response = await ymaps.geocode(coords);
      
      if (response.geoObjects.getLength() > 0) {
        const firstGeoObject = response.geoObjects.get(0);
        const address = (firstGeoObject as any).getAddressLine();
        
        onAddressChange(address);
        setSearchValue(address);
        setSuggestions([]);
      }
    } catch (error) {
      console.error("Ошибка при получении адреса:", error);
    }
  }, [onCoordinatesChange, onAddressChange]);

  const handleSearch = useCallback(async (query?: string) => {
    const searchQuery = query || searchValue;
    if (!searchQuery.trim() || !mapInstance) return;

    try {
      const ymaps = await window.ymaps;
      const response = await ymaps.geocode(searchQuery);
      
      if (response.geoObjects.getLength() > 0) {
        const firstGeoObject = response.geoObjects.get(0);
        const geoObject = firstGeoObject as any;
        const coords = geoObject.geometry.getCoordinates();
        const [lat, lng] = coords;
        const foundAddress = geoObject.getAddressLine();
        
        onCoordinatesChange(lat, lng);
        onAddressChange(foundAddress);
        setSearchValue(foundAddress);
        setSuggestions([]);
        mapInstance.setCenter(coords, 17);
      }
    } catch (error) {
      console.error("Ошибка при поиске адреса:", error);
    }
  }, [searchValue, mapInstance, onCoordinatesChange, onAddressChange]);

  const handleUseCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert("Геолокация не поддерживается вашим браузером");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng } = position.coords;
        onCoordinatesChange(lat, lng);

        try {
          const ymaps = await window.ymaps;
          const response = await ymaps.geocode([lat, lng]);
          
          if (response.geoObjects.getLength() > 0) {
            const firstGeoObject = response.geoObjects.get(0);
            const address = (firstGeoObject as any).getAddressLine();
            
            onAddressChange(address);
            setSearchValue(address);
            setSuggestions([]);
            
            if (mapInstance) {
              mapInstance.setCenter([lat, lng], 17);
            }
          }
        } catch (error) {
          console.error("Ошибка при получении адреса:", error);
        }
      },
      (error) => {
        console.error("Ошибка получения геолокации:", error);
        alert("Не удалось получить ваше местоположение");
      }
    );
  }, [mapInstance, onCoordinatesChange, onAddressChange]);

  const handleDragEnd = useCallback(async (e: any) => {
    const coords = e.get("target").geometry.getCoordinates();
    const [lat, lng] = coords;
    onCoordinatesChange(lat, lng);

    try {
      const ymaps = await window.ymaps;
      const response = await ymaps.geocode(coords);
      
      if (response.geoObjects.getLength() > 0) {
        const firstGeoObject = response.geoObjects.get(0);
        const address = (firstGeoObject as any).getAddressLine();
        
        onAddressChange(address);
        setSearchValue(address);
        setSuggestions([]);
      }
    } catch (error) {
      console.error("Ошибка при получении адреса:", error);
    }
  }, [onCoordinatesChange, onAddressChange]);

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex gap-2">
          <div className="flex-1 relative"> 
            <Label htmlFor="address-search">Поиск адреса</Label>
            <div className="flex gap-2 mt-1">
              <Input
                id="address-search"
                value={searchValue}
                onChange={(e) => handleAddressInput(e.target.value)} 
                placeholder="Введите адрес для поиска"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Button onClick={() => handleSearch()} variant="secondary" size="icon">
                <Search className="h-4 w-4" />
              </Button>
            </div>
            
            {suggestions.length > 0 && (
              <Card className="absolute z-10 w-full mt-1 shadow-lg">
                <CardContent className="p-2">
                  {suggestions.map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      className="w-full justify-start text-left"
                      onClick={() => {
                        setSearchValue(suggestion);
                        handleSearch(suggestion);
                        setSuggestions([]);
                      }}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
          
          <Button
            onClick={handleUseCurrentLocation}
            variant="outline"
            className="mt-6"
          >
            <MapPin className="h-4 w-4 mr-2" />
            Моё местоположение
          </Button>
        </div>

        <YMaps
          query={{
            apikey: "06377efc-7b87-4832-a388-3bcf11c27ffe",
            lang: "ru_RU",
          }}
        >
          <div className="h-[400px] w-full rounded-md overflow-hidden border">
            <Map
              instanceRef={(ref) => setMapInstance(ref)}
              state={{
                center: [latitude || 55.751244, longitude || 37.618423],
                zoom: 15,
                controls: ["zoomControl", "fullscreenControl"],
              }}
              width="100%"
              height="100%"
              onClick={handleMapClick}
              modules={["geocode", "control.ZoomControl", "control.FullscreenControl"]}
            >
              {latitude && longitude && (
                <Placemark
                  geometry={[latitude, longitude]}
                  options={{
                    draggable: true,
                    iconColor: "#ef4444",
                  }}
                  onDragEnd={handleDragEnd}
                />
              )}
            </Map>
          </div>
        </YMaps>

        <div className="text-sm text-muted-foreground">
          <p>📍 Текущий адрес: {address || "не указан"}</p>
          <p>🔄 Координаты: {latitude?.toFixed(6) || "—"}, {longitude?.toFixed(6) || "—"}</p>
          <p className="text-xs mt-1">💡 Кликните на карте или перетащите метку, чтобы указать точное местоположение</p>
        </div>
      </CardContent>
    </Card>
  );
}