import { PropertyType, useFiltersStore } from "@/store/filterStore";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Props {
  visible: boolean;
  onClose: () => void;
}

const TYPES: { label: string; value: PropertyType }[] = [
  { label: "All", value: null },
  { label: "House", value: "house" },
  { label: "Apartment", value: "apartment" },
  { label: "Villa", value: "villa" },
  { label: "Studio", value: "studio" },
];

const BEDS = [
  { label: "Any", value: null },
  { label: "1", value: 1 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
];

const PRICE_PERSETS = [
  { label: "Under 50K", min: null, max: 50000 },
  { label: "$50K-250K", min: 50000, max: 250000 },
  { label: "$250K-500K", min: 250000, max: 500000 },
  { label: "$500K-1M", min: 500000, max: 1000000 },
  { label: "$1M-5M", min: 1000000, max: 5000000 },
  { label: "5M +", min: 5000000, max: null },
];

const chip = (active: boolean) =>
  `px-4 py-2 rounded-full border ${active ? "bg-blue-600 border-blue-600" : "bg-white border-gray-200"}`;

const chipText = (active: boolean) =>
  `text-sm font-semibold ${active ? "text-white" : "text-gray-600"}`;

export default function FiltersModal({ visible, onClose }: Props) {
  const {
    search,
    type,
    bedrooms,
    maxPrice,
    minPrice,
    setSearch,
    setType,
    setBedrooms,
    setMaxPrice,
    setMinPrice,
    resetFilters,
  } = useFiltersStore();

  const [localMin, setLocalMin] = useState(minPrice ? String(minPrice) : "");
  const [localMax, setLocalMax] = useState(maxPrice ? String(maxPrice) : "");

  const activeCount = [type, bedrooms, minPrice, maxPrice].filter((v) => {
    return v !== null;
  }).length;

  const handleApply = () => {
    setMaxPrice(localMax ? Number(localMax) : null);
    setMinPrice(localMin ? Number(localMin) : null);
    onClose();
  };

  const handleReset = () => {
    setLocalMin("");
    setLocalMax("");
    resetFilters();
    onClose();
  };

  const shadow = {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-gray-50">
        <View className="flex-row items-center justify-between px-5 pt-6 pb-4 bg-white border-b border-gray-100">
          <TouchableOpacity onPress={onClose} className="p-1">
            <Ionicons name="close" size={22} color="#374151" />
          </TouchableOpacity>

          <Text className="text-lg font-bold text-gray-900">Filters</Text>

          <TouchableOpacity onPress={handleReset} className="p-1">
            <Text className="text-blue-600 font-semibold text-sm">Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <Text className="text-base font-bold text-gray-800 mb-3">
            Property Type
          </Text>

          <View className="flex-row flex-wrap gap-2 mb-6">
            {TYPES.map((item) => (
              <TouchableOpacity
                key={String(item.value)}
                onPress={() => setType(item.value)}
                className={chip(type === item.value)}
                style={shadow}
              >
                <Text className={chipText(type === item.value)}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-base font-bold text-gray-800 mb-3">
            Bedrooms
          </Text>

          <View className="flex-row flex-wrap gap-2 mb-6">
            {BEDS.map((item) => (
              <TouchableOpacity
                key={String(item.value)}
                onPress={() => setBedrooms(item.value)}
                className={chip(bedrooms === item.value)}
                style={shadow}
              >
                <Text className={chipText(bedrooms === item.value)}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text className="text-base font-bold text-gray-800 mb-3">
            Price Range
          </Text>

          <View className="flex-row gap-3 mb-3">
            {[
              {
                label: "Min Price",
                value: localMin,
                onChange: setLocalMin,
                placeholder: "0",
              },
              {
                label: "Max Price",
                value: localMax,
                onChange: setLocalMax,
                placeholder: "Any",
              },
            ].map(({ label, value, onChange, placeholder }) => (
              <View key={label} className="flex-1">
                <Text className="text-xs text-gray-500 mb-1.5 font-medium">
                  {label}
                </Text>
                <View
                  style={shadow}
                  className="flex-row items-center bg-white rounded-2xl px-3 border border-gray-200"
                >
                  <Text className="text-gray-400 text-sm me-1">£</Text>
                  <TextInput
                    className="flex-1 py-3 text-gray-800"
                    value={value}
                    onChangeText={(text) => onChange(text)}
                    placeholder={placeholder}
                    placeholderTextColor="#9ca3af"
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            ))}
          </View>

          <View className="flex-row flex-wrap gap-2 mb-6">
            {PRICE_PERSETS.map((item) => {
              const active = minPrice === item.min && maxPrice === item.max;
              return (
                <TouchableOpacity
                  key={String(item.min) + "-" + String(item.max)}
                  onPress={() => {
                    setMinPrice(item.min);
                    setMaxPrice(item.max);
                    setLocalMax(item.max ? String(item.max) : "");
                    setLocalMin(item.min ? String(item.min) : "");
                  }}
                  className={`px-3 py-1.5 rounded-full border ${active ? "bg-blue-50 border-blue-300" : "bg-white border-gray-200"}`}
                  style={shadow}
                >
                  <Text
                    className={`text-xs font-medium ${active ? "text-blue-600" : "text-gray-500"}`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <View className="px-5 pb-8 pt-4 bg-white border-t border-gray-100">
          <TouchableOpacity
            onPress={handleApply}
            className="bg-blue-600 rounded-2xl py-4 items-center"
            style={shadow}
          >
            <Text className="text-white font-bold text-base">
              Apply Filters {activeCount > 0 ? `(${activeCount})` : ""}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
