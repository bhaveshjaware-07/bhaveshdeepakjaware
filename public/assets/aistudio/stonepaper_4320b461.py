import random

# List of valid choices
choices = ["rock", "paper", "scissors"]

print("Welcome to the Rock-Paper-Scissors Game!")
print("Instructions: Enter rock, paper, or scissors.\n")
while True:
    user_choice = input().lower().strip()

    if user_choice in choices:
        break
    else:
        print("invalid choice! please enter rock, paper, or scissors.")
computer_choice = random.choice(choices) # generate computers move
print("Computer choice:", computer_choice)

if user_choice == computer_choice:
    print("it's a tie!")
elif user_choice =="rock" and computer_choice == "scissors":
    print("Rock wins! Congratulations, you win!")
elif user_choice =="paper" and computer_choice == "rock":
    print("Paper wins! Congratulations, you win!")
elif user_choice =="scissors" and computer_choice == "paper":
    print("Scissors wins! Congratulations, you win!")
else:
    print("computer wins! better luck next time." )