import { useAuth, useSignUp } from "@clerk/expo";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function SignUp() {
  const { signUp, errors, fetchStatus } = useSignUp();
  const { isSignedIn } = useAuth();

  const router = useRouter();

  const isLoading = fetchStatus === "fetching";

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    code: "",
  });

  if (signUp.status === "complete" || isSignedIn) {
    return null;
  }

  const onSignupPress = async () => {
    const { error } = await signUp.password({
      emailAddress: form.email,
      password: form.password,
      firstName: form.firstName,
      lastName: form.lastName,
    });

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    if (!error) signUp.verifications.sendEmailCode();
  };

  const onVerifyPress = async () => {
    await signUp.verifications.verifyEmailCode({
      code: form.code,
    });

    if (signUp.status === "complete") {
      await signUp.finalize({
        navigate: ({ decorateUrl }) => {
          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    }
  };

  if (
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0
  ) {
    return (
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("../../assets/images/logo.png")}
          className="w-32 h-16 mb-8"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Verify your email address
        </Text>
        <Text className="text-gray-500 mb-8">
          Please enter the verification code sent to{" "}
          {form.email || "your email"}
        </Text>

        <TextInput
          className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
          placeholder="Verification code"
          placeholderTextColor="#9CA3AF"
          value={form.code}
          onChangeText={(text) => setForm({ ...form, code: text })}
          autoCorrect={false}
          keyboardType="number-pad"
        />
        {errors.fields.code && (
          <Text className="text-red-500">{errors.fields.code.message}</Text>
        )}

        <TouchableOpacity
          onPress={onVerifyPress}
          disabled={isLoading || !form.code}
          className="w-full bg-blue-600 disabled:bg-blue-400 py-3 rounded-xl items-center mb-4"
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-base">
              Verify email
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="py-2"
          onPress={() => signUp.verifications.sendEmailCode()}
        >
          <Text className="text-blue-600 font-semibold text-base">
            I need a new code
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      className="bg-white"
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("../../assets/images/logo.png")}
          className="w-32 h-16 mb-8"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Create an account
        </Text>
        <Text className="text-gray-500 mb-8">
          Find your dream home with ease
        </Text>

        <View className="gap-4">
          <View className="flex-row gap-3">
            <TextInput
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3"
              placeholder="First name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              value={form.firstName}
              onChangeText={(text) => setForm({ ...form, firstName: text })}
              autoCorrect={false}
            />
            <TextInput
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3"
              placeholder="Last name"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="words"
              value={form.lastName}
              onChangeText={(text) => setForm({ ...form, lastName: text })}
              autoCorrect={false}
            />
          </View>

          <View className="gap-2">
            <TextInput
              className="w-full border border-gray-300 rounded-xl px-4 py-3"
              placeholder="Email address"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(text) => setForm({ ...form, email: text })}
              autoCorrect={false}
              keyboardType="email-address"
            />
            {errors.fields.emailAddress && (
              <Text className="text-red-500 mb-4">
                {errors.fields.emailAddress.message}
              </Text>
            )}
          </View>

          <View className="gap-2">
            <TextInput
              className="w-full border border-gray-300 rounded-xl px-4 py-3"
              placeholder="Password"
              placeholderTextColor="#9CA3AF"
              value={form.password}
              onChangeText={(text) => setForm({ ...form, password: text })}
              secureTextEntry
            />
            {errors.fields.password && (
              <Text className="text-red-500 mb-4">
                {errors.fields.password.message}
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={onSignupPress}
            disabled={
              isLoading ||
              !form.email ||
              !form.password ||
              !form.firstName ||
              !form.lastName
            }
            className="w-full bg-blue-600 disabled:bg-blue-400 py-3 rounded-xl items-center mb-4"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Sign up
              </Text>
            )}
          </TouchableOpacity>

          <View className="flex-row justify-center">
            <Text className="text-gray-700">Already have an account? </Text>
            <Link href="/sign-in" asChild>
              <Text className="text-blue-600 font-semibold">Sign in</Text>
            </Link>
          </View>

          <View nativeID="clerk-captcha" />
        </View>
      </View>
    </ScrollView>
  );
}
