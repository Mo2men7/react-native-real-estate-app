import { useSignIn } from "@clerk/expo";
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

export default function SignIn() {
  const { signIn, errors, fetchStatus } = useSignIn();

  const router = useRouter();

  const isLoading = fetchStatus === "fetching";

  const [form, setForm] = useState({
    email: "",
    password: "",
    code: "",
  });

  const onSigninPress = async () => {
    const { error } = await signIn.password({
      emailAddress: form.email,
      password: form.password,
    });

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    } else if (signIn.status === "needs_second_factor") {
      await signIn.mfa.sendPhoneCode();
    } else if (signIn.status === "needs_client_trust") {
      const emailCodeFactor = signIn.supportedSecondFactors.find(
        (factor) => factor.strategy === "email_code",
      );

      if (emailCodeFactor) {
        await signIn.mfa.sendEmailCode();
      }
    } else {
      console.error("Sign-in attempt not complete:", signIn);
    }

    // if (!error) signIn.verifications.sendEmailCode();
  };

  const onVerifyPress = async () => {
    await signIn.mfa.verifyEmailCode({
      code: form.code,
    });

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    }
  };

  if (signIn?.status === "needs_client_trust") {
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
          onPress={() => signIn.mfa.sendEmailCode()}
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
          Welcome back
        </Text>
        <Text className="text-gray-500 mb-8">Sign in to your account</Text>

        <View className="gap-4">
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
            {errors.fields.identifier && (
              <Text className="text-red-500">
                {errors.fields.identifier.message}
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
              <Text className="text-red-500">
                {errors.fields.password.message}
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={onSigninPress}
            disabled={isLoading || !form.email || !form.password}
            className="w-full bg-blue-600 disabled:bg-blue-400 py-3 rounded-xl items-center mb-4"
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Sign in
              </Text>
            )}
          </TouchableOpacity>

          <View className="flex-row justify-center">
            <Text className="text-gray-700">Don&apos;t have an account? </Text>
            <Link href="/sign-up" asChild>
              <Text className="text-blue-600 font-semibold">Sign up</Text>
            </Link>
          </View>

          <View nativeID="clerk-captcha" />
        </View>
      </View>
    </ScrollView>
  );
}
