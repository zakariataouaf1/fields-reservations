import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, Lock } from "lucide-react";

const formSchema = z.object({
  email: z.string().email("Please enter a valid email").min(2).max(50),
  password: z.string().min(8, "Password must be at least 8 characters").max(20),
});

export default function UserLogin() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "zakaria@gmail.com",
      password: "123456789",
    },
  });

  const { isSubmitting } = form.formState;
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/pitches");
    }
  });

  const onSubmit = async (values) => {
    try {
      await login(values);
      navigate("/pitches");
    } catch ({ response }) {
      form.setError("email", { message: response.data.errors.email });
    }
  };

  return (
    <div className="w-full">
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-2xl font-medium text-gray-800 relative">
          Login
          <div className="absolute bottom-0 left-0 h-1 w-6 bg-green-500 mt-1"></div>
        </h2>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-0 h-4 w-4 text-green-500 z-10" />
                    <Input
                      placeholder="Entrez votre adresse e-mail"
                      className="h-11 pl-8 border-0 border-b-2 border-gray-300 rounded-none bg-transparent focus:border-green-500 focus:ring-0 text-base font-medium transition-all duration-300"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div className="relative flex items-center">
                    <Lock className="absolute left-0 h-4 w-4 text-green-500 z-10" />
                    <Input
                      type="password"
                      placeholder="Entrez votre mot de passe"
                      className="h-11 pl-8 border-0 border-b-2 border-gray-300 rounded-none bg-transparent focus:border-green-500 focus:ring-0 text-base font-medium transition-all duration-300"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Social Login */}
          <div className="mt-5">
            <p className="text-sm text-gray-600 mb-3">
              Ou connectez-vous avec :
            </p>
            <div className="flex space-x-3">
              <button
                type="button"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow"
              >
                <img
                  src="/icons/login-page-icons/google.png"
                  alt="Google"
                  className="w-5 h-5"
                />
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow"
              >
                <img
                  src="/icons/login-page-icons/facebook.png"
                  alt="Facebook"
                  className="w-5 h-5"
                />
              </button>
            </div>
          </div>

          <Button
            disabled={isSubmitting}
            type="submit"
            className="w-full h-11 text-white font-bold text-base bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 rounded-lg transition-all duration-300 mt-6"
          >
            {isSubmitting && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
            {isSubmitting ? "Connexion..." : "Connexion"}
          </Button>
        </form>
      </Form>

      {/* Sign Up Link */}
      <div className="text-center mt-4">
        <p className="text-sm text-gray-600">
          Vous n'avez pas de compte ?{" "}
          <button className="text-green-600 hover:text-green-700 font-medium hover:underline">
            Inscrivez-vous maintenant
          </button>
        </p>
      </div>
    </div>
  );
}
