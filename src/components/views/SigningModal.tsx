import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, FileText, Calendar, User, Pen, ChevronDown, AlertCircle } from 'lucide-react'
import { Button, Input } from '../ui'

interface SigningModalProps {
  isOpen: boolean
  onClose: () => void
  documentTitle: string
  instanceId: bigint
  onSign: () => Promise<void>
  isSigning: boolean
}

export function SigningModal({
  isOpen,
  onClose,
  documentTitle,
  instanceId,
  onSign,
  isSigning,
}: SigningModalProps) {
  const [signerName, setSignerName] = useState('')
  const [signature, setSignature] = useState('')
  const [showJumpButton, setShowJumpButton] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [hasReadDocument, setHasReadDocument] = useState(false)

  const contentRef = useRef<HTMLDivElement>(null)
  const signingSectionRef = useRef<HTMLDivElement>(null)

  const todayDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  useEffect(() => {
    if (!isOpen) {
      setSignerName('')
      setSignature('')
      setShowJumpButton(false)
      setValidationError(null)
      setHasReadDocument(false)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && contentRef.current) {
      contentRef.current.scrollTop = 0
    }
  }, [isOpen])

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget
    const scrollTop = container.scrollTop
    const scrollHeight = container.scrollHeight
    const clientHeight = container.clientHeight

    const scrollPercentage = (scrollTop / (scrollHeight - clientHeight)) * 100
    setShowJumpButton(scrollPercentage > 5 && scrollPercentage < 80)

    if (scrollPercentage > 60) {
      setHasReadDocument(true)
    }
  }

  const scrollToSigning = () => {
    signingSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const validateAndSign = async () => {
    setValidationError(null)

    if (!signerName.trim()) {
      setValidationError('Please enter your full name')
      return
    }

    if (!signature.trim()) {
      setValidationError('Please enter your signature')
      return
    }

    const normalizedName = signerName.trim().toLowerCase().replace(/\s+/g, ' ')
    const normalizedSignature = signature.trim().toLowerCase().replace(/\s+/g, ' ')

    if (normalizedName !== normalizedSignature) {
      setValidationError('Your signature must match your name exactly')
      return
    }

    if (!hasReadDocument) {
      setValidationError('Please scroll through the document before signing')
      return
    }

    await onSign()
  }

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[90vh] bg-card border border-border rounded-xl shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">{documentTitle}</h2>
                <p className="text-xs text-muted">Document #{instanceId.toString()}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isSigning}
              className="p-2 rounded-lg text-muted hover:text-foreground hover:bg-card-hover transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div
            ref={contentRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-6"
          >
            {/* Document Content */}
            <div className="prose prose-sm prose-invert max-w-none mb-8">
              <h3 className="text-foreground">Terms and Conditions</h3>

              <p className="text-muted-foreground">
                This Agreement ("Agreement") is entered into as of the date signed below
                between the parties identified herein. Please read this document carefully
                before signing.
              </p>

              <h4 className="text-foreground mt-6">1. Definitions</h4>
              <p className="text-muted-foreground">
                For purposes of this Agreement, the following terms shall have the meanings
                set forth below: "Party" refers to any individual or entity entering into
                this Agreement. "Services" refers to the goods and/or services described
                in this Agreement.
              </p>

              <h4 className="text-foreground mt-6">2. Terms of Agreement</h4>
              <p className="text-muted-foreground">
                The Parties hereby agree to be bound by the terms and conditions set forth
                in this Agreement. Each Party represents and warrants that it has full
                power and authority to enter into this Agreement and to perform its
                obligations hereunder.
              </p>

              <h4 className="text-foreground mt-6">3. Obligations</h4>
              <p className="text-muted-foreground">
                Each Party agrees to fulfill their respective obligations as outlined in
                this Agreement. Failure to comply with these terms may result in
                termination of this Agreement and/or legal action.
              </p>

              <h4 className="text-foreground mt-6">4. Confidentiality</h4>
              <p className="text-muted-foreground">
                The Parties agree to maintain the confidentiality of any proprietary
                information shared during the course of this Agreement. This obligation
                shall survive the termination of this Agreement.
              </p>

              <h4 className="text-foreground mt-6">5. Limitation of Liability</h4>
              <p className="text-muted-foreground">
                Neither Party shall be liable for any indirect, incidental, special,
                consequential, or punitive damages arising out of or related to this
                Agreement, regardless of whether such damages are based on contract,
                tort, strict liability, or any other theory.
              </p>

              <h4 className="text-foreground mt-6">6. Governing Law</h4>
              <p className="text-muted-foreground">
                This Agreement shall be governed by and construed in accordance with the
                laws of the applicable jurisdiction, without regard to its conflict of
                law principles.
              </p>

              <h4 className="text-foreground mt-6">7. Entire Agreement</h4>
              <p className="text-muted-foreground">
                This Agreement constitutes the entire agreement between the Parties with
                respect to the subject matter hereof and supersedes all prior or
                contemporaneous understandings or agreements, whether written or oral.
              </p>

              <div className="mt-8 p-4 bg-info/10 border border-info/20 rounded-lg">
                <p className="text-sm text-info m-0">
                  By signing below, you acknowledge that you have read, understood, and
                  agree to be bound by the terms and conditions of this Agreement.
                </p>
              </div>
            </div>

            {/* Signing Section */}
            <div ref={signingSectionRef} className="border-t border-border pt-6 mt-6">
              <h3 className="text-lg font-semibold text-foreground mb-6 flex items-center gap-2">
                <Pen className="w-5 h-5 text-primary" />
                Sign Document
              </h3>

              <div className="space-y-4">
                {/* Full Name */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                    <User className="w-4 h-4" />
                    Full Name (as it will appear on the document)
                  </label>
                  <Input
                    placeholder="Enter your full legal name"
                    value={signerName}
                    onChange={(e) => {
                      setSignerName(e.target.value)
                      setValidationError(null)
                    }}
                    disabled={isSigning}
                  />
                </div>

                {/* Signature */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                    <Pen className="w-4 h-4" />
                    Signature (type your name exactly as above)
                  </label>
                  <Input
                    placeholder="Type your signature"
                    value={signature}
                    onChange={(e) => {
                      setSignature(e.target.value)
                      setValidationError(null)
                    }}
                    disabled={isSigning}
                    className="font-serif italic"
                  />
                  <p className="text-xs text-muted mt-1">
                    Your typed signature must match your full name exactly
                  </p>
                </div>

                {/* Date (Read-only) */}
                <div>
                  <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
                    <Calendar className="w-4 h-4" />
                    Today's Date
                  </label>
                  <div className="px-4 py-3 bg-background border border-border rounded-lg text-foreground">
                    {todayDate}
                  </div>
                  <p className="text-xs text-muted mt-1">
                    This date is automatically set and cannot be changed
                  </p>
                </div>

                {/* Validation Error */}
                <AnimatePresence>
                  {validationError && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="flex items-center gap-2 px-4 py-3 bg-error/10 border border-error/20 rounded-lg text-error text-sm"
                    >
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{validationError}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sign Button */}
                <Button
                  onClick={validateAndSign}
                  loading={isSigning}
                  disabled={isSigning || !signerName.trim() || !signature.trim()}
                  size="lg"
                  className="w-full mt-2"
                  icon={<Pen className="w-4 h-4" />}
                >
                  Sign Document
                </Button>
              </div>
            </div>
          </div>

          {/* Jump to Sign Button (DocuSign-style) */}
          <AnimatePresence>
            {showJumpButton && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute bottom-24 left-1/2 -translate-x-1/2"
              >
                <button
                  onClick={scrollToSigning}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 transition-colors"
                >
                  <span className="text-sm font-medium">Jump to Sign</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
