from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score


def analyze_model(model, X_test, y_test):

    predictions = model.predict(X_test)

    results = {}

    results["accuracy"] = accuracy_score(y_test, predictions)

    results["precision"] = precision_score(y_test, predictions, average="weighted", zero_division=0)

    results["recall"] = recall_score(y_test, predictions, average="weighted", zero_division=0)

    results["f1_score"] = f1_score(y_test, predictions, average="weighted", zero_division=0)

    return results