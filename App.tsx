import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { createClient } from "@supabase/supabase-js";
import { LinearGradient } from "expo-linear-gradient";

// Types
interface Quote {
  id: number;
  category: string;
  quote: string;
  author: string;
  mood: string;
  image_url?: string;
  date_added: string;
}

type MoodType =
  | "Reflective"
  | "Inspired"
  | "Romantic"
  | "Calm"
  | "Hopeful"
  | "Thoughtful";

// Supabase Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || "your-supabase-url";
const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY || "your-supabase-anon-key";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const PAYPAL_SUPPORT = process.env.PAYPAL_SUPPORT || "your-paypal-support-link";
const PAYPAL_COFFEE = process.env.PAYPAL_SUPPORT || "your-paypal-support-link";

const { width } = Dimensions.get("window");

export default function App() {
  const [dailyQuote, setDailyQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fadeAnim] = useState(new Animated.Value(0));

  // Fetch daily quote from Supabase
  const fetchDailyQuote = async (): Promise<void> => {
    try {
      // Get all quotes
      const { data, error } = await supabase
        .from("quotes")
        .select("*")
        .order("id", { ascending: true });

      if (error) throw error;

      if (data && data.length > 0) {
        // Calculate daily quote based on day of year
        const today = new Date();
        const start = new Date(today.getFullYear(), 0, 0);
        const diff = today.getTime() - start.getTime();
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);

        const quoteIndex = dayOfYear % data.length;
        setDailyQuote(data[quoteIndex]);

        // Animate in
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }).start();
      }
    } catch (error) {
      console.error("Error fetching quote:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyQuote();
  }, []);

  const handleDonation = (url: string): void => {
    Linking.openURL(url).catch((err) =>
      console.error("Error opening link:", err)
    );
  };

  const getMoodGradient = (mood: string): string[] => {
    const gradients: Record<MoodType, string[]> = {
      Reflective: ["#6366f1", "#8b5cf6"],
      Inspired: ["#f59e0b", "#f97316"],
      Romantic: ["#ec4899", "#f43f5e"],
      Calm: ["#14b8a6", "#06b6d4"],
      Hopeful: ["#3b82f6", "#0ea5e9"],
      Thoughtful: ["#8b5cf6", "#6366f1"],
    };
    return gradients[mood as MoodType] || ["#475569", "#334155"];
  };

  if (isLoading) {
    return (
      <LinearGradient
        colors={["#0f172a", "#1e3a8a", "#0f172a"]}
        style={styles.container}
      >
        <StatusBar style="light" />
        <ActivityIndicator size="large" color="#cbd5e1" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={["#1e3977ff", "#5f76acff", "silver"]}
      style={styles.container}
    >
      <StatusBar style="light" />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Daily Wisdom</Text>
          <Text style={styles.subtitle}>Your daily dose of inspiration</Text>
        </View>

        {/* Quote Card */}
        {dailyQuote && (
          <View style={styles.card}>
            <LinearGradient
              colors={
                getMoodGradient(dailyQuote.mood).concat(
                  "rgba(15, 23, 42, 0.8)"
                ) as [string, string, ...string[]]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              {/* Category Badge */}
              <View style={styles.categoryBadge}>
                <Text style={styles.categoryText}>{dailyQuote.category}</Text>
              </View>

              {/* Quote */}
              <Text style={styles.quote}>"{dailyQuote.quote}"</Text>

              {/* Author & Mood */}
              <View style={styles.footer}>
                <Text style={styles.author}>— {dailyQuote.author}</Text>
                <View style={styles.moodBadge}>
                  <Text style={styles.moodText}>{dailyQuote.mood}</Text>
                </View>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Donation Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.supportButton}
            onPress={() => handleDonation(PAYPAL_SUPPORT)}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>❤️ Support My Work</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.coffeeButton}
            onPress={() => handleDonation(PAYPAL_COFFEE)}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>☕ Buy Me a Coffee</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <Text style={styles.footerText}>
          New quote every day • Made with love
        </Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    width: width * 0.9,
    maxWidth: 400,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#e2e8f0",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#94a3b8",
  },
  card: {
    borderRadius: 24,
    overflow: "hidden",
    marginBottom: 30,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  cardGradient: {
    padding: 28,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(51, 65, 85, 0.5)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(71, 85, 105, 0.5)",
  },
  categoryText: {
    color: "#cbd5e1",
    fontSize: 12,
    fontWeight: "600",
  },
  quote: {
    fontSize: 22,
    lineHeight: 34,
    color: "#f1f5f9",
    fontStyle: "italic",
    marginBottom: 24,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  author: {
    fontSize: 16,
    color: "#94a3b8",
    fontWeight: "500",
  },
  moodBadge: {
    backgroundColor: "rgba(59, 130, 246, 0.2)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.3)",
  },
  moodText: {
    color: "#93c5fd",
    fontSize: 12,
    fontWeight: "600",
  },
  buttonContainer: {
    marginBottom: 24,
  },
  supportButton: {
    backgroundColor: "#475569",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#64748b",
  },
  coffeeButton: {
    backgroundColor: "#d97706",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f59e0b",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  footerText: {
    textAlign: "center",
    color: "#64748b",
    fontSize: 12,
  },
});
