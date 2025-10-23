import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaSearch, FaMapMarkerAlt } from 'react-icons/fa';
import { WiHumidity, WiStrongWind, WiBarometer, WiHorizonAlt, WiSunrise, WiSunset } from 'react-icons/wi';
import { MdVisibility } from 'react-icons/md';
import { TiWeatherPartlySunny } from 'react-icons/ti';

function App() {
  const [data, setData] = useState({})
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('metric')

  const API_KEY = process.env.REACT_APP_WEATHER_API_KEY

  // Get user's location on mount
  useEffect(() => {
    getUserLocation()
  }, [])

  // Get user's geolocation
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeatherByCoords(position.coords.latitude, position.coords.longitude)
        },
        (error) => {
          console.log('Geolocation error:', error)
        }
      )
    }
  }

  // Fetch weather by coordinates
  const fetchWeatherByCoords = async (lat, lon) => {
    setLoading(true)
    setError('')
    
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
    
    try {
      const response = await axios.get(url)
      setData(response.data)
      setError('')
    } catch (err) {
      setError('Unable to fetch weather data.')
      setData({})
      console.error('Error fetching weather data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Search by location name
  const searchLocation = async (event) => {
    if (event && event.key === 'Enter') {
      performSearch()
    }
  }

  // Search button click
  const handleSearchClick = () => {
    performSearch()
  }

  // search function
  const performSearch = async () => {
    if (!location.trim()) {
      setError('Please enter a location')
      return
    }

    setLoading(true)
    setError('')
    
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=${unit}&appid=${API_KEY}`
    
    try {
      const response = await axios.get(url)
      setData(response.data)
      setError('')
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError('Location not found. Please try again.')
      } else if (err.response && err.response.status === 401) {
        setError('Invalid API key. Please check your configuration.')
      } else {
        setError('Unable to fetch weather. Please try again.')
      }
      setData({})
      console.error('Error fetching weather data:', err)
    } finally {
      setLoading(false)
      setLocation('')
    }
  }

  // Toggle temperature unit
  const toggleUnit = () => {
    const newUnit = unit === 'metric' ? 'imperial' : 'metric'
    setUnit(newUnit)
    
    // refetch with new unit
    if (data.name) {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${data.name}&units=${newUnit}&appid=${API_KEY}`
      axios.get(url).then((response) => {
        setData(response.data)
      }).catch((err) => {
        console.error('Error refetching with new unit:', err)
      })
    }
  }

  // Get weather icon URL
  const getWeatherIcon = (iconCode) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`
  }

  // Convert timestamp to readable time
  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  // Get current date
  const getCurrentDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    return new Date().toLocaleDateString('en-US', options)
  }

  // Temperature symbol
  const tempSymbol = unit === 'metric' ? '°C' : '°F'
  const speedUnit = unit === 'metric' ? 'm/s' : 'mph'

  return (
    <div className="app">
      {/* Header with Unit Toggle */}
      <div className="header">
        <button 
          className="unit-toggle" 
          onClick={toggleUnit}
          aria-label="Toggle temperature unit"
        >
          {unit === 'metric' ? '°F' : '°C'}
        </button>
        <button 
          className="location-btn" 
          onClick={getUserLocation}
          aria-label="Get current location"
          title="Use my location"
        >
          <FaMapMarkerAlt />
        </button>
      </div>

      {/* Search Section */}
      <div className="search">
        <div className="search-wrapper">
          <input 
            id="location-search"
            name="location"
            value={location} 
            onChange={event => setLocation(event.target.value)} 
            onKeyPress={searchLocation}
            placeholder="Search for a city..." 
            type="text"
            disabled={loading}
            aria-label="City search input"
            autoComplete="off"
          />
          <button 
            className="search-btn" 
            onClick={handleSearchClick}
            disabled={loading}
            aria-label="Search button"
          >
            <FaSearch />
          </button>
        </div>
        {error && <p className="error-message" role="alert">{error}</p>}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="loading" role="status" aria-live="polite">
          <div className="spinner"></div>
          <p>Loading weather data...</p>
        </div>
      ) : data.name ? (
        <div className="container">
          {/* Date Display */}
          <div className="date">
            <p>{getCurrentDate()}</p>
          </div>

          {/* Top Section */}
          <div className="top">
            <div className="location">
              <p>{data.name}</p>
              {data.sys && <span className="country">{data.sys.country}</span>}
            </div>
            
            {/* Weather Icon */}
            {data.weather && (
              <div className="weather-icon">
                <img 
                  src={getWeatherIcon(data.weather[0].icon)} 
                  alt={data.weather[0].description}
                />
              </div>
            )}

            <div className="temp">
              {data.main && <h1>{Math.round(data.main.temp)}{tempSymbol}</h1>}
            </div>
            <div className="description">
              {data.weather && <p>{data.weather[0].description}</p>}
            </div>
            <div className="temp-range">
              {data.main && (
                <p>
                  H: {Math.round(data.main.temp_max)}{tempSymbol} 
                  {' • '} 
                  L: {Math.round(data.main.temp_min)}{tempSymbol}
                </p>
              )}
            </div>
          </div>
          
          {/* Bottom Section */}
          <div className="bottom">
            <div className="feels">
              <div className="stat-icon">
                <TiWeatherPartlySunny />
              </div>
              <div className="stat-content">
                <p className="label">Feels Like</p>
                {data.main && <p className="value">{Math.round(data.main.feels_like)}{tempSymbol}</p>}
              </div>
            </div>
            <div className="humidity">
              <div className="stat-icon">
                <WiHumidity />
              </div>
              <div className="stat-content">
                <p className="label">Humidity</p>
                {data.main && <p className="value">{data.main.humidity}%</p>}
              </div>
            </div>
            <div className="wind">
              <div className="stat-icon">
                <WiStrongWind />
              </div>
              <div className="stat-content">
                <p className="label">Wind Speed</p>
                {data.wind && <p className="value">{data.wind.speed.toFixed(1)} {speedUnit}</p>}
              </div>
            </div>
          </div>

          {/* Additional Info Section */}
          {data.main && (
            <div className="additional-info">
              <div className="info-item">
                <div className="info-icon">
                  <WiBarometer />
                </div>
                <div className="info-text">
                  <span className="info-label">Pressure</span>
                  <span className="info-value">{data.main.pressure} hPa</span>
                </div>
              </div>
              <div className="info-item">
                <div className="info-icon">
                  <MdVisibility />
                </div>
                <div className="info-text">
                  <span className="info-label">Visibility</span>
                  <span className="info-value">
                    {unit === 'metric' 
                      ? `${(data.visibility / 1000).toFixed(1)} km`
                      : `${(data.visibility / 1609).toFixed(1)} mi`
                    }
                  </span>
                </div>
              </div>
              {data.sys && (
                <>
                  <div className="info-item">
                    <div className="info-icon sunrise-icon">
                      <WiSunrise />
                    </div>
                    <div className="info-text">
                      <span className="info-label">Sunrise</span>
                      <span className="info-value">{formatTime(data.sys.sunrise)}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon sunset-icon">
                      <WiSunset />
                    </div>
                    <div className="info-text">
                      <span className="info-label">Sunset</span>
                      <span className="info-value">{formatTime(data.sys.sunset)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="welcome">
          <div className="welcome-icon">
            <WiHorizonAlt />
          </div>
          <h2>Weather App</h2>
          <p>Search for a city or use your current location</p>
        </div>
      )}
    </div>
  );
}

export default App;