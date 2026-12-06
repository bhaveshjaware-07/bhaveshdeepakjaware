import time
import random


def safe_input(prompt=""):
    """Read input, but return None instead of crashing if no input is available."""
    try:
        return input(prompt)
    except EOFError:
        return None


class Pet:
    def __init__(self, name):
        self.name = name
        self.hunger = 50
        self.happiness = 50
        self.health = 100
        self.last_update = time.time()

    def update_status(self):
        """Update pet attributes based on elapsed time."""
        current_time = time.time()
        elapsed = int(current_time - self.last_update)

        if elapsed >= 10:
            periods = elapsed // 10

            self.hunger = min(100, self.hunger + periods * 5)
            self.happiness = max(0, self.happiness - periods * 3)

            if self.hunger >= 80:
                self.health = max(0, self.health - periods * 5)

            self.last_update += periods * 10

    def feed(self):
        self.update_status()

        if self.health == 0:
            print(f"{self.name} is too weak to eat!")
            return

        self.hunger = max(0, self.hunger - 20)
        self.happiness = min(100, self.happiness + 5)

        print(f"\n{self.name} enjoyed the food! 🍖")

    def play(self):
        self.update_status()

        if self.health == 0:
            print(f"{self.name} is too weak to play!")
            return

        if self.hunger >= 80:
            print(f"{self.name} is too hungry to play!")
            return

        self.happiness = min(100, self.happiness + 20)
        self.hunger = min(100, self.hunger + 10)

        print(f"\nYou played with {self.name}! 🎾")

    def visit_vet(self):
        self.update_status()

        self.health = min(100, self.health + 30)

        print(f"\n{self.name} received medical care! 🏥")

    def show_status(self):
        self.update_status()

        print("\n========== PET STATUS ==========")
        print(f"Name      : {self.name}")
        print(f"Hunger    : {self.hunger}/100")
        print(f"Happiness : {self.happiness}/100")
        print(f"Health    : {self.health}/100")
        print("================================")

        if self.hunger >= 80:
            print("⚠️ Your pet is very hungry!")

        if self.happiness <= 20:
            print("⚠️ Your pet is unhappy!")

        if self.health <= 30:
            print("⚠️ Your pet needs medical attention!")

        if self.health == 0:
            print("Your pet is too weak to eat or play.")

    def random_event(self):
        """Occasionally introduce a random event."""
        if random.randint(1, 5) == 1:
            self.happiness = max(0, self.happiness - 5)
            print(f"\n{self.name} is feeling a little bored!")


def main():
    print("🐾 WELCOME TO VIRTUAL PET GAME 🐾")

    pet_name = safe_input("\nEnter your pet's name: ")
    if pet_name is None:
        print("\nNo input available. Exiting.")
        return
    pet_name = pet_name.strip()

    while not pet_name:
        pet_name = safe_input("Pet name cannot be empty. Enter again: ")
        if pet_name is None:
            print("\nNo input available. Exiting.")
            return
        pet_name = pet_name.strip()

    pet = Pet(pet_name)

    print(f"\nCongratulations! {pet.name} is now your pet! ❤️")

    while True:
        print("\n========== MAIN MENU ==========")
        print("1. Feed Pet 🍖")
        print("2. Play with Pet 🎾")
        print("3. Visit Vet 🏥")
        print("4. Check Pet Status 📊")
        print("5. Exit Game 🚪")
        print("===============================")

        choice = safe_input("Enter your choice (1-5): ")
        if choice is None:
            print("\nInput ended. Exiting game.")
            break
        choice = choice.strip()

        if choice == "1":
            pet.feed()

        elif choice == "2":
            pet.play()

        elif choice == "3":
            pet.visit_vet()

        elif choice == "4":
            pet.show_status()

        elif choice == "5":
            print(f"\nGoodbye! Take care of {pet.name}! ❤️")
            print("Remember: Pets need love and attention every day!")
            break

        else:
            print("\nInvalid choice! Please select between 1 and 5.")

        pet.random_event()


if __name__ == "__main__":
    main()