from app.services.ml_service import predict_category

sample_ticket = "I cannot log into my account after resetting my password"

prediction = predict_category(sample_ticket)

print("Sample ticket:", sample_ticket)
print("Predicted category:", prediction)
