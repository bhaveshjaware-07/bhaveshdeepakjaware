import random
import math
from datetime import datetime

# Store all bank accounts
accounts = {}

# Custom banking exceptions
class BankingError(Exception):
    """Base exception for banking operations."""
    pass

class InvalidAmountError(BankingError):
    """Raised when an invalid amount is entered."""
    pass

class InsufficientFundsError(BankingError):
    """Raised when balance is insufficient."""
    pass

class AccountNotFoundError(BankingError):
    """Raised when an account does not exist."""
    pass

class PayeeError(BankingError):
    """Raised when payee validation fails."""
    pass

class Account:
    """Class representing a virtual bank account."""
    used_account_ids = set()
    def __init__(self, name, initial_balance=0):
        """Initialize account attributes."""
        self.name = name
        # Generate a unique 8-digit account ID
        while True:
            account_id = random.randint(10000000, 99999999)
            if account_id not in Account.used_account_ids:
                Account.used_account_ids.add(account_id)
                self.account_id = account_id
                break
        self.balance = initial_balance
        self.transaction_history = []
        self.payees = set()
        if initial_balance > 0:
            self.transaction_history.append(
                f"{datetime.now()} - Initial Deposit: ${initial_balance:.2f}"
            )
    def deposit(self, amount):
        """Deposit money into the account."""
        if not isinstance(amount, (int, float)) or not math.isfinite(amount):
            raise InvalidAmountError("Invalid deposit amount.")
        if amount <= 0:
            raise InvalidAmountError(
                "Deposit amount must be positive."
            )
        self.balance += amount
        self.transaction_history.append(
            f"{datetime.now()} - Deposit: ${amount:.2f}"
        )
        print("Deposit successful!")
        print(f"Current Balance: ${self.balance:.2f}")
    def withdraw(self, amount):
        """Withdraw money from the account."""
        if not isinstance(amount, (int, float)) or not math.isfinite(amount):
            raise InvalidAmountError("Invalid withdrawal amount.")
        if amount <= 0:
            raise InvalidAmountError(
                "Withdrawal amount must be positive."
            )
        if amount > self.balance:
            raise InsufficientFundsError("Insufficient balance.")
        self.balance -= amount
        self.transaction_history.append(
            f"{datetime.now()} - Withdrawal: ${amount:.2f}"
        )
        print("Withdrawal successful!")
        print(f"Current Balance: ${self.balance:.2f}")
    def add_payee(self, payee_account_id):
        """Add a payee to the account."""
        if payee_account_id not in accounts:
            raise AccountNotFoundError(
                "Payee account does not exist."
            )
        if payee_account_id == self.account_id:
            raise PayeeError(
                "Cannot add your own account as a payee."
            )
        if payee_account_id in self.payees:
            raise PayeeError("Payee already exists.")
        self.payees.add(payee_account_id)
        print("Payee added successfully!")
    def transfer(self, payee_account_id, amount, accounts):
        """Transfer money to an approved payee."""
        if payee_account_id not in accounts:
            raise AccountNotFoundError(
                "Invalid payee account ID."
            )
        if payee_account_id not in self.payees:
            raise PayeeError(
                "Please add this payee before transferring."
            )
        if not isinstance(amount, (int, float)) or not math.isfinite(amount):
            raise InvalidAmountError(
                "Invalid transfer amount."
            )
        if amount <= 0:
            raise InvalidAmountError(
                "Transfer amount must be positive."
            )
        if amount > self.balance:
            raise InsufficientFundsError(
                "Insufficient balance for transfer."
            )
        payee_account = accounts[payee_account_id]
        # Update account balances
        self.balance -= amount
        payee_account.balance += amount
        # Record sender transaction
        self.transaction_history.append(
            f"{datetime.now()} - Transfer Sent: "
            f"${amount:.2f} to Account {payee_account_id}"
        )
        # Record receiver transaction
        payee_account.transaction_history.append(
            f"{datetime.now()} - Transfer Received: "
            f"${amount:.2f} from Account {self.account_id}"
        )
        print("Transfer successful!")
        print(f"Transferred Amount: ${amount:.2f}")
        print(f"Remaining Balance: ${self.balance:.2f}")
    def view_transaction_history(self):
        """Display all account transactions."""
        print("\n========== TRANSACTION HISTORY ==========")
        if not self.transaction_history:
            print("No transactions found.")
            return
        for transaction in self.transaction_history:
            print(transaction)
    def view_details(self):
        """Display account information and payees."""
        print("\n========== ACCOUNT DETAILS ==========")
        print(f"Account Holder: {self.name}")
        print(f"Account ID: {self.account_id}")
        print(f"Balance: ${self.balance:.2f}")
        print("\nAdded Payees:")
        if not self.payees:
            print("No payees added.")
        else:
            for payee_id in sorted(self.payees):
                print(payee_id)

def safe_input(prompt):
    """Handle input safely, including EOFError."""
    try:
        return input(prompt)
    except EOFError:
        print("\nInput unavailable. Exiting application safely.")
        return None

def get_account():
    """Find an account using its account ID."""
    account_input = safe_input("Enter Account ID: ")
    if account_input is None:
        raise EOFError
    try:
        account_id = int(account_input)
    except ValueError:
        print("Invalid account ID.")
        return None
    if account_id not in accounts:
        print("Account not found.")
        return None
    return accounts[account_id]

def get_amount():
    """Get and validate a positive transaction amount."""
    amount_input = safe_input("Enter amount: ")
    if amount_input is None:
        raise EOFError
    try:
        amount = float(amount_input)
    except ValueError:
        print("Please enter a valid numeric amount.")
        return None
    if not math.isfinite(amount) or amount <= 0:
        print("Amount must be greater than zero.")
        return None
    return amount

def main():
    """Main menu-driven Virtual Banking Application."""
    while True:
        print("\n======================================")
        print("       VIRTUAL BANKING APPLICATION")
        print("======================================")
        print("1. Create Account")
        print("2. Deposit Money")
        print("3. Withdraw Money")
        print("4. Add Payee")
        print("5. Transfer Money")
        print("6. View Account Details")
        print("7. View Transaction History")
        print("8. Exit")
        print("======================================")
        choice = safe_input("Enter your choice: ")
        if choice is None:
            break
        choice = choice.strip()
        try:
            if choice == "1":
                print("\n========== CREATE ACCOUNT ==========")
                name = safe_input("Enter Account Holder Name: ")
                if name is None:
                    break
                name = name.strip()
                if not name:
                    print("Account holder name cannot be empty.")
                    continue
                balance_input = safe_input(
                    "Enter Initial Balance (default 0): "
                )
                if balance_input is None:
                    break
                try:
                    initial_balance = (
                        float(balance_input)
                        if balance_input.strip()
                        else 0.0
                    )
                    if (
                        not math.isfinite(initial_balance)
                        or initial_balance < 0
                    ):
                        raise InvalidAmountError(
                            "Invalid initial balance."
                        )
                except ValueError:
                    print("Please enter a valid balance.")
                    continue
                except InvalidAmountError as error:
                    print(error)
                    continue
                account = Account(name, initial_balance)
                accounts[account.account_id] = account
                print("\nAccount created successfully!")
                print("Account Holder:", account.name)
                print("Account ID:", account.account_id)
                print(f"Balance: ${account.balance:.2f}")
            elif choice == "2":
                print("\n========== DEPOSIT MONEY ==========")
                account = get_account()
                if account is not None:
                    amount = get_amount()
                    if amount is not None:
                        account.deposit(amount)
            elif choice == "3":
                print("\n========== WITHDRAW MONEY ==========")
                account = get_account()
                if account is not None:
                    amount = get_amount()
                    if amount is not None:
                        account.withdraw(amount)
            elif choice == "4":
                print("\n========== ADD PAYEE ==========")
                account = get_account()
                if account is not None:
                    payee_input = safe_input(
                        "Enter Payee Account ID: "
                    )
                    if payee_input is None:
                        break
                    try:
                        payee_id = int(payee_input)
                        account.add_payee(payee_id)
                    except ValueError:
                        print("Invalid payee account ID.")
            elif choice == "5":
                print("\n========== TRANSFER MONEY ==========")
                account = get_account()
                if account is not None:
                    payee_input = safe_input(
                        "Enter Payee Account ID: "
                    )
                    if payee_input is None:
                        break
                    try:
                        payee_id = int(payee_input)
                    except ValueError:
                        print("Invalid payee account ID.")
                        continue
                    amount = get_amount()
                    if amount is not None:
                        account.transfer(
                            payee_id, amount, accounts
                        )
            elif choice == "6":
                print("\n========== ACCOUNT DETAILS ==========")
                account = get_account()
                if account is not None:
                    account.view_details()
            elif choice == "7":
                print("\n========== TRANSACTION HISTORY ==========")
                account = get_account()
                if account is not None:
                    account.view_transaction_history()
            elif choice == "8":
                print("\nThank you for using Virtual Banking Application!")
                print("Goodbye!")
                break
            else:
                print("Invalid choice. Select between 1 and 8.")
        except BankingError as error:
            print("Banking Error:", error)
        except (ValueError, TypeError) as error:
            print("Invalid operation:", error)
        except EOFError:
            break
    print("Banking application closed.")

if __name__ == "__main__":
    main()