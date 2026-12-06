import random
import string


def generate_password(length, use_uppercase, use_lowercase, use_digits, use_special):
    """Generate a random password.
    
    Args:
        length (int): Number of characters in the password.
        use_uppercase (bool): Inculde A-Z.
        use_lowercase (bool): Include a-z.
        use_digits (bool): Include 0-9.
        use_special (bool): Include punctuation characters.

        Returns:
            str: The generated password.
        """
    characters = ""

    if use_uppercase:
        characters += string.ascii_uppercase

    if use_lowercase:
        characters += string.ascii_lowercase

    if use_digits:
        characters += string.digits

    if use_special:
        characters += string.punctuation

    generated_password = ""
    for i in range(length):
        generated_password += random.choice(characters)

    return generated_password

def ask_yes_no(question):
    """Ask a yes/no question and keep asking until the answer is valid.
    Returns:
        bool: True for yes, False for no.
    """
    while True:
        answer = input(question +"(yes/no):").strip().lower()
        if answer in ("yes","y"):
            return True
        if answer in ("no","n"):
            return False
        print("Please enter 'yes' or 'no'.")

def ask_length(minimum=6):
    """Ask for the password length and keep asking until it is vaild.

    returns:
        int: A length that is at least 'minimum'
     """
    while True:
        user_input = input (f"enter password length (minimum {minimum}):").strip()
        
        try:
            length = int(user_input)
        except ValueError:
            print("Please enter a whole number (for example,12).")
            continue

        if length < minimum:
            print(f"password length must be at least {minimum}!")
            continue

        return length

def ask_character_type():
    """Ask which character type to include.
    Re-Prompts until at least one type it select.

    Returns:
        tuple: (use_uppercase, use_lowercase lowercase,use_digits,use_special),
        or None if input ended
   """ 
    while True:
        use_uppercase = ask_yes_no("Include uppercase letters ?")
        use_lowercase = ask_yes_no("Include lowercase letter?")
        use_digits = ask_yes_no("Include numbers?")
        use_special = ask_yes_no("Include special characters?")

        if None in (use_uppercase, use_lowercase, use_digits, use_special):
            return None

        if use_uppercase or use_lowercase or use_digits or use_special:
            return use_uppercase, use_lowercase, use_digits, use_special

        print("you must select at least one character type. Try again.\n")

def main():
    """ Run the password generated"""
    length = ask_length()
    if length is None:
        return

    choices = ask_character_type()
    if choices is None:
        return

    use_uppercase, use_lowercase, use_digits, use_special = ask_character_type()

    generated_password = generate_password(
        length, use_uppercase, use_lowercase, use_digits, use_special
    )
    print("generated password:", generated_password)


main()