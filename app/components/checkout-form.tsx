"use client"

import { useState } from "react"

import type React from "react"
import { AlertTitle } from "@/components/ui/alert" // Import AlertTitle
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert" // Import Alert and AlertDescription
import { useCart } from "../context/cart-context"

interface CheckoutFormProps {
  onBack: () => void
}

// Configuration EmailJS - Clé publique directe
const EMAILJS_CONFIG = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_sz1jaoy",
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_tphpcz6",
  publicKey: "p4zHQAQ0aMFhElxvr", // Votre clé publique EmailJS
  recipientEmail: process.env.NEXT_PUBLIC_RECIPIENT_EMAIL || "cvdigital.staff@gmail.com",
}

export function CheckoutForm({ onBack }: CheckoutFormProps) {
  const { cartItems, getTotalPrice, clearCart } = useCart()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [orderNumber, setOrderNumber] = useState("")
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    notes: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber)
  }

  const sendEmailDirectly = async (orderData: any) => {
    if (
      !EMAILJS_CONFIG.serviceId ||
      !EMAILJS_CONFIG.templateId ||
      !EMAILJS_CONFIG.publicKey || // Vérification toujours utile
      !EMAILJS_CONFIG.recipientEmail
    ) {
      throw new Error("Configuration EmailJS manquante. Vérifiez vos variables d'environnement et la clé publique.")
    }

    // Formatage des articles pour le template EmailJS
    const ordersForEmail = orderData.items.map((item: any) => ({
      name: item.name,
      units: item.quantity,
      price: item.price.toFixed(2), // Prix unitaire
      image_url: item.images[0] || "/placeholder.svg", // Première image du produit
      selected_size: item.selectedSize, // Ajout de la taille
      selected_color: item.selectedColor, // Ajout de la couleur
    }))

    // Calcul des totaux pour le template
    const subtotal = getTotalPrice()
    const shipping = 0.0 // À adapter si vous avez des frais de livraison
    const tax = 0.0 // À adapter si vous avez des taxes
    const total = subtotal + shipping + tax

    // Formatage des données pour le template EmailJS
    const templateParams = {
      to_email: EMAILJS_CONFIG.recipientEmail,
      customer_name: `${orderData.customer.firstName} ${orderData.customer.lastName}`,
      customer_email: orderData.customer.email,
      customer_phone: orderData.customer.phone,
      customer_address: `${orderData.customer.address}, ${orderData.customer.city} ${orderData.customer.postalCode}`, // Combiner pour une seule ligne
      orders: ordersForEmail, // C'est maintenant un tableau d'objets
      cost: {
        subtotal: subtotal.toFixed(2),
        shipping: shipping.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
      },
      customer_notes: orderData.customer.notes || "Aucune note particulière",
      order_date: new Date().toLocaleString("fr-FR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      order_number: orderData.orderNumber,
      email: EMAILJS_CONFIG.recipientEmail, // Pour le footer du template
    }

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          service_id: EMAILJS_CONFIG.serviceId,
          template_id: EMAILJS_CONFIG.templateId,
          user_id: EMAILJS_CONFIG.publicKey, // Utilisation de la clé publique directement
          template_params: templateParams,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Erreur EmailJS: ${response.status} - ${errorText}`)
      }

      return { success: true, message: "Email envoyé avec succès" }
    } catch (error) {
      console.error("Erreur lors de l'envoi de l'email:", error)
      throw error
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError("")

    try {
      // Génération du numéro de commande
      const generatedOrderNumber = `CMD-${Date.now()}`

      // Préparation des données de commande
      const orderData = {
        customer: formData,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          images: item.images, // Assurez-vous que les images sont passées
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),
        total: getTotalPrice(),
        orderDate: new Date().toISOString(),
        orderNumber: generatedOrderNumber,
      }

      // Envoi direct via EmailJS côté client
      await sendEmailDirectly(orderData)

      // Succès
      setOrderNumber(generatedOrderNumber)
      setIsSubmitted(true)

      // Log pour debug
      console.log("✅ Commande envoyée par email:", {
        client: `${orderData.customer.firstName} ${orderData.customer.lastName}`,
        email: orderData.customer.email,
        total: `${orderData.total.toFixed(2)}€`,
        articles: orderData.items.length,
        date: new Date().toLocaleString("fr-FR"),
        numeroCommande: generatedOrderNumber,
      })

      // Vider le panier après 5 secondes
      setTimeout(() => {
        clearCart()
        onBack()
      }, 5000)
    } catch (error) {
      console.error("❌ Erreur:", error)
      setSubmitError(
        "Une erreur s'est produite lors de l'envoi de votre commande. Veuillez vérifier votre connexion internet et réessayer. Détails: " +
          (error instanceof Error ? error.message : String(error)),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-6 p-6">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
          <AlertTitle className="w-12 h-12 text-green-500">CheckCircle</AlertTitle>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-green-600">Commande envoyée !</h2>
          <p className="text-gray-600 text-lg">Merci pour votre commande !</p>
        </div>

        <Card className="w-full max-w-md">
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Numéro de commande :</span>
                <div className="flex items-center gap-2">
                  <code className="bg-gray-100 px-2 py-1 rounded text-sm">{orderNumber}</code>
                  <Button variant="ghost" size="icon" onClick={copyOrderNumber} className="w-6 h-6">
                    Copy
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                Mail
                <span>Email envoyé au commerçant ✓</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Alert>
          AlertCircle
          <AlertDescription>
            <strong>Prochaines étapes :</strong>
            <br />• Nous vous contacterons dans les 24h
            <br />• Confirmation des détails de livraison
            <br />• Envoi des informations de paiement
          </AlertDescription>
        </Alert>

        <div className="text-sm text-gray-500 space-y-1">
          <p>Conservez votre numéro de commande pour le suivi</p>
          <p>Redirection automatique dans quelques secondes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={onBack}>
          ArrowLeft
        </Button>
        <h2 className="text-xl font-semibold">Finaliser la commande</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">Mail Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    placeholder="Votre prénom"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Nom *</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    placeholder="Votre nom"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  placeholder="votre.email@exemple.com"
                />
              </div>

              <div>
                <Label htmlFor="phone">Téléphone *</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  placeholder="06 12 34 56 78"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Adresse de livraison</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="address">Adresse complète *</Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  placeholder="123 rue de la Paix"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">Ville *</Label>
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    placeholder="Paris"
                  />
                </div>
                <div>
                  <Label htmlFor="postalCode">Code postal *</Label>
                  <Input
                    id="postalCode"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    required
                    placeholder="75001"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notes (optionnel)</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Commentaires sur votre commande, préférences de livraison, questions..."
                value={formData.notes}
                onChange={handleInputChange}
                rows={3}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Récapitulatif de commande</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                    className="flex justify-between items-start text-sm border-b pb-2"
                  >
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-gray-500">
                        Taille: {item.selectedSize} • Couleur: {item.selectedColor}
                      </p>
                      <p className="text-gray-500">Quantité: {item.quantity}</p>
                    </div>
                    <span className="font-medium">{(item.price * item.quantity).toFixed(2)} €</span>
                  </div>
                ))}
                <div className="border-t pt-3 flex justify-between font-semibold text-lg">
                  <span>Total:</span>
                  <span className="text-pink-600">{getTotalPrice().toFixed(2)} €</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {submitError && (
            <Alert variant="destructive">
              AlertCircle
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <Alert>
            Mail
            <AlertDescription>
              <strong>Mode de paiement :</strong> Le paiement se fera après confirmation de votre commande. Nous vous
              contacterons pour convenir du mode de paiement (virement, espèces à la livraison, etc.).
            </AlertDescription>
          </Alert>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Envoi en cours...
              </>
            ) : (
              <>Mail Envoyer la commande</>
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
