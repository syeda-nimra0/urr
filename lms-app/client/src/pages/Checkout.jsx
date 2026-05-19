import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import API from "../api/axios";
import { GraduationCap, Lock, Loader2, ArrowLeft } from "lucide-react";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "pk_test_your_key_here");

function CheckoutForm({ course, clientSecret }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError("");

    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      }
    );

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
    } else if (paymentIntent.status === "succeeded") {
      // Give webhook a moment to process enrollment
      setTimeout(() => navigate("/dashboard"), 1500);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Card details</label>
        <div className="border border-gray-200 rounded-lg p-3.5 bg-white">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "15px",
                  color: "#1f2937",
                  fontFamily: "Inter, system-ui, sans-serif",
                  "::placeholder": { color: "#9ca3af" },
                },
                invalid: { color: "#ef4444" },
              },
            }}
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || processing}
        className="btn-primary w-full flex items-center justify-center gap-2 py-3"
      >
        {processing ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
        ) : (
          <><Lock size={14} /> Pay ${course?.price}</>
        )}
      </button>

      <p className="text-xs text-gray-400 text-center flex items-center justify-center gap-1">
        <Lock size={10} /> Secured by Stripe
      </p>
    </form>
  );
}

export default function Checkout() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const init = async () => {
      try {
        const courseRes = await API.get(`/courses/${courseId}`);
        setCourse(courseRes.data);

        const intentRes = await API.post("/payments/create-intent", { courseId });
        setClientSecret(intentRes.data.clientSecret);
      } catch (err) {
        setError(err.response?.data?.message || "Could not initialize payment.");
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [courseId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">LearnHub</span>
        </div>

        <div className="card p-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-5"
          >
            <ArrowLeft size={14} /> Back
          </button>

          {/* Course summary */}
          {course && (
            <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100">
              <img
                src={course.thumbnail || `https://placehold.co/80x60/6366f1/fff?text=Course`}
                alt={course.title}
                className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
              />
              <div>
                <p className="text-xs text-indigo-600 font-medium mb-0.5">{course.category}</p>
                <p className="font-semibold text-gray-900">{course.title}</p>
                <p className="text-sm text-gray-500 mt-0.5">{course.lessons?.length || 0} lessons</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-2xl font-bold text-gray-900">${course.price}</p>
                <p className="text-xs text-gray-500">one-time</p>
              </div>
            </div>
          )}

          {error ? (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
              {error}
            </div>
          ) : clientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm course={course} clientSecret={clientSecret} />
            </Elements>
          ) : null}
        </div>
      </div>
    </div>
  );
}
