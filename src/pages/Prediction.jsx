import React, { useState, useEffect } from 'react';
import { Car, Upload, TrendingUp, Award, CheckCircle, AlertCircle, Loader2, Zap, Shield, Star } from 'lucide-react';

const Prediction = () => {
    const [formData, setFormData] = useState({
        carName: '',
        manufactureYear: '',
        mileage: '',
        fuelType: 'Petrol',
        transmission: 'Automatic',
        engineCC: '',
        bodyType: 'Sedan'
    });
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [modelInfo, setModelInfo] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);

    // Fetch model info on component mount
    useEffect(() => {
        fetchModelInfo();
    }, []);

    const fetchModelInfo = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/model-info');
            const data = await response.json();
            if (data.status === 'success') {
                setModelInfo(data);
            }
        } catch (err) {
            console.log('Model info fetch failed');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError(null); // Clear errors on input change
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setPrediction(null);

        try {
            const response = await fetch('http://localhost:5000/api/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (data.status === 'success') {
                setPrediction(data);
                setShowSuccess(true);
                setTimeout(() => setShowSuccess(false), 3000);
            } else {
                setError(data.message || 'Prediction failed');
            }
        } catch (error) {
            setError('Failed to connect to prediction service');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 py-12 px-4">
            {/* Animated background elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse delay-500"></div>
            </div>

            <div className="relative max-w-6xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-16">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6 shadow-2xl">
                        <Car className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-6xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent mb-4">
                        AI Car Valuator
                    </h1>
                    <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
                        Get instant, AI-powered vehicle valuations with industry-leading accuracy using advanced machine learning
                    </p>
                    
                    {/* Stats Row */}
                    {modelInfo && (
                        <div className="flex justify-center space-x-8 mt-8">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-emerald-400">
                                    {(modelInfo.model_performance[modelInfo.best_model]?.r2_score * 100).toFixed(1)}%
                                </div>
                                <div className="text-sm text-slate-400">Accuracy</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-400">{modelInfo.best_model}</div>
                                <div className="text-sm text-slate-400">AI Model</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-400">{modelInfo.feature_count}</div>
                                <div className="text-sm text-slate-400">Features</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Form Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
                    {/* Trust Indicators */}
                    <div className="flex justify-center space-x-6 mb-8">
                        <div className="flex items-center space-x-2 text-emerald-400">
                            <Shield className="w-5 h-5" />
                            <span className="text-sm font-medium">Secure</span>
                        </div>
                        <div className="flex items-center space-x-2 text-blue-400">
                            <Zap className="w-5 h-5" />
                            <span className="text-sm font-medium">Instant</span>
                        </div>
                        <div className="flex items-center space-x-2 text-purple-400">
                            <Star className="w-5 h-5" />
                            <span className="text-sm font-medium">Accurate</span>
                        </div>
                    </div>

                    {/* Quick Fill Options */}
                    <div className="mb-8">
                        <label className="block text-lg font-semibold text-white mb-4">
                            <Zap className="inline w-5 h-5 mr-2" />
                            Quick Fill Popular Cars
                        </label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { name: 'Toyota Corolla', year: 2020, cc: 1600, fuel: 'Petrol', trans: 'Automatic' },
                                { name: 'Honda Civic', year: 2019, cc: 1800, fuel: 'Petrol', trans: 'Automatic' },
                                { name: 'Suzuki Alto', year: 2021, cc: 1000, fuel: 'Petrol', trans: 'Manual' },
                                { name: 'BMW 320i', year: 2018, cc: 2000, fuel: 'Petrol', trans: 'Automatic' }
                            ].map((car, index) => (
                                <button
                                    key={index}
                                    onClick={() => setFormData(prev => ({
                                        ...prev,
                                        carName: car.name,
                                        manufactureYear: car.year.toString(),
                                        engineCC: car.cc.toString(),
                                        fuelType: car.fuel,
                                        transmission: car.trans
                                    }))}
                                    className="p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-white text-sm font-medium transition-all duration-200 hover:scale-105"
                                >
                                    {car.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Input Fields */}
                            {[
                                { label: 'Car Name', name: 'carName', type: 'text', placeholder: 'e.g. Toyota Corolla', icon: Car },
                                { label: 'Manufacture Year', name: 'manufactureYear', type: 'number', placeholder: 'e.g. 2018', icon: null },
                                { label: 'Mileage (km)', name: 'mileage', type: 'number', placeholder: 'e.g. 45000', icon: null },
                                { label: 'Engine CC', name: 'engineCC', type: 'number', placeholder: 'e.g. 1500', icon: null }
                            ].map(field => (
                                <div key={field.name} className="space-y-3">
                                    <label className="block text-base font-semibold text-white">
                                        {field.icon && <field.icon className="inline w-4 h-4 mr-2" />}
                                        {field.label}
                                    </label>
                                    <input
                                        type={field.type}
                                        name={field.name}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                        required
                                        placeholder={field.placeholder}
                                        className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 backdrop-blur-sm"
                                    />
                                </div>
                            ))}

                            {/* Dropdown Fields */}
                            {[
                                { 
                                    label: 'Fuel Type', 
                                    name: 'fuelType', 
                                    options: ['Petrol', 'Diesel', 'Hybrid', 'Electric'] 
                                },
                                { 
                                    label: 'Transmission', 
                                    name: 'transmission', 
                                    options: ['Automatic', 'Manual'] 
                                },
                                { 
                                    label: 'Body Type', 
                                    name: 'bodyType', 
                                    options: ['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible'] 
                                }
                            ].map(field => (
                                <div key={field.name} className="space-y-3">
                                    <label className="block text-base font-semibold text-white">{field.label}</label>
                                    <select
                                        name={field.name}
                                        value={formData[field.name]}
                                        onChange={handleChange}
                                        className="w-full px-6 py-4 bg-white/10 border border-white/20 rounded-xl text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 backdrop-blur-sm"
                                    >
                                        {field.options.map(option => (
                                            <option key={option} value={option} className="bg-slate-800">
                                                {option}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>

                        <div className="pt-6">
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className={`w-full py-5 px-8 rounded-2xl font-bold text-white text-lg transition-all duration-300 transform hover:scale-[1.02] shadow-xl ${
                                    loading 
                                        ? 'bg-slate-600 cursor-not-allowed' 
                                        : 'bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:shadow-2xl hover:shadow-blue-500/25'
                                }`}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center">
                                        <Loader2 className="animate-spin -ml-1 mr-3 h-6 w-6" />
                                        Analyzing Vehicle...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center">
                                        <TrendingUp className="mr-3 h-6 w-6" />
                                        Get AI Valuation
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Success Message */}
                {showSuccess && (
                    <div className="fixed top-8 right-8 bg-emerald-500 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center space-x-3 z-50 animate-pulse">
                        <CheckCircle className="w-6 h-6" />
                        <span className="font-semibold">Valuation Complete!</span>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-500/20 backdrop-blur-lg border border-red-500/30 rounded-2xl p-6 mb-8">
                        <div className="flex items-center space-x-3">
                            <AlertCircle className="w-6 h-6 text-red-400" />
                            <p className="text-red-300 font-medium text-lg">{error}</p>
                        </div>
                    </div>
                )}

                {/* Prediction Result */}
                {prediction && (
                    <div className="bg-gradient-to-br from-emerald-500/20 to-blue-500/20 backdrop-blur-lg rounded-3xl border border-emerald-500/30 p-8 text-center shadow-2xl">
                        <div className="flex justify-center mb-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-full flex items-center justify-center shadow-xl">
                                <Award className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        
                        <h3 className="text-2xl font-bold text-white mb-4">Estimated Market Value</h3>
                        
                        <div className="text-6xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent mb-6">
                            Rs. {prediction.predicted_price?.toLocaleString()}
                        </div>
                        
                        {/* Enhanced prediction details */}
                        {prediction.price_range && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                                    <div className="text-sm text-slate-300">Price Range</div>
                                    <div className="text-lg font-semibold text-white">
                                        Rs. {Math.round(prediction.price_range.min).toLocaleString()} - Rs. {Math.round(prediction.price_range.max).toLocaleString()}
                                    </div>
                                </div>
                                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                                    <div className="text-sm text-slate-300">Confidence</div>
                                    <div className="text-lg font-semibold text-emerald-400">
                                        {(prediction.confidence * 100).toFixed(1)}%
                                    </div>
                                </div>
                                <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
                                    <div className="text-sm text-slate-300">AI Model</div>
                                    <div className="text-lg font-semibold text-blue-400">
                                        {prediction.model_used}
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <p className="text-slate-300 text-base leading-relaxed">
                            This valuation is based on advanced machine learning analysis of market data, 
                            vehicle specifications, and current market trends.
                        </p>
                    </div>
                )}

                {/* Footer */}
                <div className="text-center mt-12">
                    <p className="text-slate-400">
                        Powered by advanced AI • Real-time market analysis • Trusted by professionals
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Prediction;