"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle } from "lucide-react"

interface MobileConfirmationDialogProps {
  open: boolean
  onClose: () => void
  phoneNumber: string
  countryCode: string
}

export default function MobileConfirmationDialog({
  open,
  onClose,
  phoneNumber,
  countryCode,
}: MobileConfirmationDialogProps) {
  const [animationStep, setAnimationStep] = useState(0)

  useEffect(() => {
    if (open) {
      // Reset animation when dialog opens
      setAnimationStep(0)

      // Animate the confirmation steps
      const timer1 = setTimeout(() => setAnimationStep(1), 1000)
      const timer2 = setTimeout(() => setAnimationStep(2), 2000)
      const timer3 = setTimeout(() => setAnimationStep(3), 3000)

      return () => {
        clearTimeout(timer1)
        clearTimeout(timer2)
        clearTimeout(timer3)
      }
    }
  }, [open])

  // Update the formatPhoneForDisplay function to handle international formats better
  const formatPhoneForDisplay = (phone: string, code: string) => {
    // Remove the country code if it's at the beginning of the phone number
    let displayNumber = phone
    if (phone.startsWith(code)) {
      displayNumber = phone.substring(code.length)
    }

    // Format based on country code
    switch (code) {
      case "+1": // US/Canada
        if (displayNumber.length === 10) {
          return `${code} (${displayNumber.substring(0, 3)}) ${displayNumber.substring(3, 6)}-${displayNumber.substring(6)}`
        }
        break
      case "+44": // UK
        if (displayNumber.length >= 10) {
          return `${code} ${displayNumber.substring(0, 4)} ${displayNumber.substring(4, 7)} ${displayNumber.substring(7)}`
        }
        break
      case "+91": // India
        if (displayNumber.length === 10) {
          return `${code} ${displayNumber.substring(0, 5)} ${displayNumber.substring(5)}`
        }
        break
      case "+61": // Australia
        if (displayNumber.length === 9) {
          return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 6)} ${displayNumber.substring(6)}`
        }
        break
      case "+33": // France
        if (displayNumber.length === 9) {
          return `${code} ${displayNumber.substring(0, 1)} ${displayNumber.substring(1, 3)} ${displayNumber.substring(3, 5)} ${displayNumber.substring(5, 7)} ${displayNumber.substring(7, 9)}`
        }
        break
      case "+49": // Germany
        if (displayNumber.length >= 10) {
          return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 7)} ${displayNumber.substring(7)}`
        }
        break
      case "+86": // China
        if (displayNumber.length === 11) {
          return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 7)} ${displayNumber.substring(7)}`
        }
        break
    }

    // Default formatting for other country codes
    if (displayNumber.length > 6) {
      return `${code} ${displayNumber.substring(0, 3)} ${displayNumber.substring(3, 6)} ${displayNumber.substring(6)}`
    }

    // If no specific formatting applies, return with country code
    return `${code} ${displayNumber}`
  }

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Mobile Confirmation</DialogTitle>
          <DialogDescription className="text-center">Registration confirmation sent to your mobile</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center py-6">
          <div className="relative w-48 h-80 bg-gray-800 rounded-3xl overflow-hidden border-8 border-gray-700 mb-6">
            {/* Phone screen */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-purple-900">
              {/* Notch */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl"></div>

              {/* Message animation */}
              <div className="absolute inset-x-2 top-10 bottom-2 bg-black/40 backdrop-blur-sm rounded-xl p-3 overflow-hidden">
                <div className="flex flex-col h-full">
                  <div className="text-xs text-white/70 text-center mb-2">DisasterAlert</div>

                  <AnimatePresence>
                    {animationStep >= 1 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-green-500/20 border border-green-500/30 rounded-lg p-2 mb-2"
                      >
                        <div className="text-xs text-white">
                          <span className="font-bold">CONFIRMATION:</span> You have successfully registered for
                          DisasterAlert SMS notifications.
                        </div>
                      </motion.div>
                    )}

                    {animationStep >= 2 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-2 mb-2"
                      >
                        <div className="text-xs text-white">
                          <span className="font-bold">INFO:</span> You will receive alerts for disasters in your area.
                        </div>
                      </motion.div>
                    )}

                    {animationStep >= 3 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-amber-500/20 border border-amber-500/30 rounded-lg p-2"
                      >
                        <div className="text-xs text-white">
                          <span className="font-bold">TEST ALERT:</span> This is a test message to confirm your alerts
                          are working.
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-auto text-xs text-white/50 text-center">
                    {formatPhoneForDisplay(phoneNumber, countryCode)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center mb-2">
              <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
              <span className="font-medium">Registration Successful</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Mandatory confirmation messages have been sent to your mobile phone
            </p>
            <Button onClick={onClose} className="bg-gradient-to-r from-blue-600 to-purple-600">
              Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
